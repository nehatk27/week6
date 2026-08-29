import { Router } from "express";

import {
  createTicketController,
  listTicketsController,
  getTicketByIdController,
  updateTicketStatusController,
  assignTicketController,
  deleteTicketController,
} from "../controllers/ticketController";

import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/authorize";

const router = Router();

router.post(
  "/tickets",
  authenticate,
  authorize("CUSTOMER"),
  createTicketController,
);
router.get("/tickets", authenticate, listTicketsController);
router.get("/tickets/:id", authenticate, getTicketByIdController);
router.patch(
  "/tickets/:id/status",
  authenticate,
  authorize("ADMIN", "AGENT"),
  updateTicketStatusController,
);
router.patch(
  "/tickets/:id/assign",
  authenticate,
  authorize("ADMIN"),
  assignTicketController,
);
router.delete(
  "/tickets/:id",
  authenticate,
  authorize("ADMIN"),
  deleteTicketController,
);

export default router;
