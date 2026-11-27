import { Router } from "express";
import { read } from "../../controller/ping/get-ping";

export const routerPrivate = Router();

routerPrivate.get("/ping", read);
