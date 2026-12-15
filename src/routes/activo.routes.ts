import { Router } from "express";
import { ActivoController } from "../controllers/ActivoController.js";

export function createActivoRouter(controller: ActivoController): Router {
    const router = Router();

    router.get("/", controller.listar);
    router.get("/:id", controller.buscarPorId);
    router.post("/", controller.crear);
    router.put("/:id", controller.reemplazar);
    router.delete("/:id", controller.eliminar);

    return router;
}
