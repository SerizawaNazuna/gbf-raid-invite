"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.startApiServer = startApiServer;
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const client_1 = require("../client");
function startApiServer() {
    const app = (0, express_1.default)();
    const PORT = process.env.PORT || 3001;
    app.use((0, cors_1.default)());
    app.use(express_1.default.json());
    app.get('/api/raids/:id', async (req, res) => {
        try {
            const raid = await client_1.prisma.raid.findUnique({
                where: { id: req.params.id },
                include: { participants: true },
            });
            if (!raid) {
                return res.status(404).json({ error: 'Raid not found' });
            }
            res.json(raid);
        }
        catch (err) {
            console.error(err);
            res.status(500).json({ error: 'Internal server error' });
        }
    });
    app.listen(PORT, () => {
        console.log(`API Server running on port ${PORT}`);
    });
}
