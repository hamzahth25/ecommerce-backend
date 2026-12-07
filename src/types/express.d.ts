import type { PublicUser } from "./user.type";

declare global {
    namespace Express {
        interface Request {
            user?: PublicUser;
        }
    }
}

export { };