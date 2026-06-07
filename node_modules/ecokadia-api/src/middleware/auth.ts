import { Request, Response, NextFunction } from "express";
import { auth } from "../auth/index.js";

export const requireAuth = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const headers = new Headers();
        for (const [key, value] of Object.entries(req.headers)) {
            if (value) headers.append(key, Array.isArray(value) ? value.join(',') : value);
        }
        
        const session = await auth.api.getSession({
            headers
        });

        if (!session) {
            return res.status(401).json({ error: "Unauthorized" });
        }

        // Attach session to request for downstream use
        (req as any).user = session.user;
        (req as any).session = session.session;
        
        next();
    } catch (error) {
        console.error("Auth middleware error:", error);
        res.status(500).json({ error: "Internal Server Error during authentication" });
    }
};
