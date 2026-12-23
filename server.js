import express from "express";
import cors from "cors";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import "dotenv/config";
import jwt from "jsonwebtoken";
import authenticate from "./middleware/auth.js";

const prisma = new PrismaClient();
const app = express();

app.use(express.json());
app.use(cors());

app.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body ?? {}

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !name.trim() ||
            name.trim().length > 100
        ) {
            return res.status(400).json({
                message: "Invalid registration data"
            })
        }

        const normalizedEmail = email.trim().toLowerCase()

        if (
            normalizedEmail.length > 254 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
        ) {
            return res.status(400).json({
                message: "Invalid email"
            })
        }

        if ([...password].length < 15 || Buffer.byteLength(password) > 72) {
            return res.status(400).json({
                message: "Invalid password length"
            })
        }

        const passwordHash = await bcrypt.hash(password, 12)

        const user = await prisma.user.create({
            data: {
                name: name.trim(),
                email: normalizedEmail,
                passwordHash
            },
            select: {
                id: true,
                name: true,
                email: true
            }
        })

        res.status(201).json(user)

    } catch (error) {
        if (error.code === "P2002") {
            return res.status(409).json({
                message: "Email already registered"
            })
        }

        res.status(500).json({
            message: "Registration failed"
        })
    }
})

app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body ?? {}

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password ||
            Buffer.byteLength(password) > 72
        ) {
            return res.status(400).json({
                message: "Invalid login data"
            })
        }

        const user = await prisma.user.findUnique({
            where: {
                email: email.trim().toLowerCase()
            }
        })

        if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
            return res.status(401).json({
                message: "Invalid email or password"
            })
        }

        const token = jwt.sign(
            { sub: user.id },
            process.env.JWT_SECRET,
            { algorithm: "HS256", expiresIn: "1h" }
        )

        res.status(200).json({
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email
            }
        })

    } catch (error) {
        res.status(500).json({
            message: "Login failed"
        })
    }
})

function validateBillingDetails(data) {
    const { billingCycle, nextBillingDate, durationMonths } = data

    if (
        billingCycle !== undefined &&
        !["Monthly", "Yearly"].includes(billingCycle)
    ) {
        return "Invalid billing cycle"
    }

    if (
        durationMonths !== undefined &&
        durationMonths !== null &&
        (
            !Number.isInteger(durationMonths) ||
            durationMonths < 1 ||
            durationMonths > 12
        )
    ) {
        return "Duration must be between 1 and 12 months"
    }

    if (nextBillingDate !== undefined && nextBillingDate !== null) {
        if (
            typeof nextBillingDate !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(nextBillingDate)
        ) {
            return "Invalid billing date"
        }

        const date = new Date(`${nextBillingDate}T00:00:00Z`)

        if (
            Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== nextBillingDate
        ) {
            return "Invalid billing date"
        }
    }

    return null
}

function isValidPrice(price) {
    return (
        typeof price === "string" &&
        /^\d+(\.\d{1,2})?$/.test(price) &&
        Number.isFinite(Number(price))
    )
}

function formatSubscription(subscription) {
    const billingCycle = subscription.billingCycle ?? "Monthly"

    return {
        id: subscription.id,
        serviceName: subscription.name,
        accountEmail: subscription.email,
        price: subscription.age,
        monthlyPrice: billingCycle === "Yearly"
            ? (Number(subscription.age) / 12).toFixed(2)
            : subscription.age,
        category: subscription.category,
        status: subscription.status,
        billingCycle,
        nextBillingDate: subscription.nextBillingDate ?? null,
        durationMonths: subscription.durationMonths ?? null
    }
}

app.use("/subscriptions", authenticate)

app.post("/subscriptions", async (req, res) => {
    const data = req.body ?? {}
    const price = data.price !== undefined
        ? data.price
        : data.monthlyPrice

    const billingError = validateBillingDetails(data)

    if (billingError) {
        return res.status(400).json({
            message: billingError
        })
    }

    if (!isValidPrice(price)) {
        return res.status(400).json({
            message: "Invalid price"
        })
    }

    if (data.billingCycle === "Yearly" && data.price === undefined) {
        return res.status(400).json({
            message: "Provide the yearly billing price"
        })
    }

    const subscription = await prisma.subscription.create({
        data: {
            name: data.serviceName,
            email: data.accountEmail,
            age: price,
            category: data.category,
            status: data.status,
            billingCycle: data.billingCycle ?? "Monthly",
            nextBillingDate: data.nextBillingDate ?? null,
            durationMonths: data.durationMonths ?? null,
            userId: req.userId
        }
    })

    res.status(201).json(formatSubscription(subscription))
})

app.get("/subscriptions", async (req, res) => {
    const subscriptions = await prisma.subscription.findMany({
        where: {
            userId: req.userId
        }
    })

    const formattedSubscriptions = subscriptions.map(formatSubscription)

    res.status(200).json(formattedSubscriptions)
})

app.put("/subscriptions/:id", async (req, res) => {
    const data = req.body ?? {}
    const price = data.price !== undefined
        ? data.price
        : data.monthlyPrice

    const billingError = validateBillingDetails(data)

    if (billingError) {
        return res.status(400).json({
            message: billingError
        })
    }

    if (price !== undefined && !isValidPrice(price)) {
        return res.status(400).json({
            message: "Invalid price"
        })
    }

    if (data.billingCycle !== undefined && data.price === undefined) {
        return res.status(400).json({
            message: "Provide the billing price"
        })
    }

    if (data.price === undefined && data.monthlyPrice !== undefined) {
        const existingSubscription = await prisma.subscription.findFirst({
            where: {
                id: req.params.id,
                userId: req.userId
            },
            select: {
                billingCycle: true
            }
        })

        if (!existingSubscription) {
            return res.status(404).json({
                message: "Subscription not found"
            })
        }

        if (existingSubscription.billingCycle === "Yearly") {
            return res.status(400).json({
                message: "Use price to update yearly subscriptions"
            })
        }
    }

    const subscription = await prisma.subscription.update({
        where: {
            id: req.params.id,
            userId: req.userId
        },
        data: {
            name: data.serviceName,
            email: data.accountEmail,
            age: price,
            category: data.category,
            status: data.status,
            billingCycle: data.billingCycle,
            nextBillingDate: data.nextBillingDate,
            durationMonths: data.durationMonths
        }
    })

    res.status(200).json(formatSubscription(subscription))
})

app.delete("/subscriptions/:id", async (req, res) => {
    await prisma.subscription.delete({
        where: {
            id: req.params.id,
            userId: req.userId
        }
    })

    res.status(200).json({
        message: "Subscription deleted successfully!"
    })
})

app.use((error, req, res, next) => {
    if (res.headersSent) {
        return next(error)
    }

    if (error.code === "P2025") {
        return res.status(404).json({
            message: "Subscription not found"
        })
    }

    res.status(500).json({
        message: "Internal server error"
    })
})

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`)
})