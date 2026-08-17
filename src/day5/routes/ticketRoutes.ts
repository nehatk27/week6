import { Router } from "express";

import {
  createTicketController,
  listTicketsController,
  getTicketByIdController,
  updateTicketStatusController,
  assignTicketController,
  deleteTicketController,
} from "../controllers/ticketController";

const router = Router();

router.post("/tickets", createTicketController);
router.get("/tickets", listTicketsController);
router.get("/tickets/:id", getTicketByIdController);
router.patch("/tickets/:id/status", updateTicketStatusController);
router.patch("/tickets/:id/assign", assignTicketController);
router.delete("/tickets/:id", deleteTicketController);

export default router;
