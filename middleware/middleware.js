import jwt from "jsonwebtoken"

export function authMiddleware (req, res, next) {
    const authHeader = req.headers.authorization
    
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Lack of Authority" })
    }

    try {
        const token = authHeader.split(" ")[1]
        const decodedPayload = jwt.verify(token, process.env.JWT_KEY)

        req.user = decodedPayload
        next()
    } 
    catch (e) {
        res.status(401).json({ error: "Expired/Invalid token" })
    }
}