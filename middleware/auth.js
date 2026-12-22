import jwt from "jsonwebtoken";

function authenticate(req, res, next) {
    const authorization = req.headers.authorization

    if (!authorization?.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Unauthorized" })
    }

    const token = authorization.slice(7)

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ["HS256"]
        })

        if (
            typeof decoded.sub !== "string" ||
            !/^[a-f0-9]{24}$/i.test(decoded.sub)
        ) {
            return res.status(401).json({ message: "Invalid token" })
        }

        req.userId = decoded.sub

    } catch (error) {
        return res.status(401).json({ message: "Invalid or expired token" })
    }

    next()
}

export default authenticate