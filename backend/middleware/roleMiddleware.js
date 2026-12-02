
const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {

        // Check whether user is authenticated
        if (!req.user) {
            return res.status(401).json({
                message: "User not authenticated"
            });
        }

        // Check whether user's role is allowed
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: "Access denied. You are not authorized"
            });
        }

        // User has permission
        next();
    };
};

export default authorizeRoles;
