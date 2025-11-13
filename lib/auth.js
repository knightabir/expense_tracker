import jwt from 'jsonwebtoken'

export function verifyToken(token) {
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        return decoded
    } catch (error) {
        return null
    }
}

export function getTokenFromRequest(req) {
    const authHeader = req.headers.get("authorization")
    if (!authHeader) return null
    const token = authHeader.replace("Bearer ", "")
    return token
}