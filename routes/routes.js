import express from "express";
import userControls from "./userControls.js";
import tdControls from "./tdControls.js";
import avControls from "./availableControls.js";
import LoginControls from "./loginControls.js";
import frontendControls from "./frontendControls.js";
import clientControls from "./clientsControl.js";
import carriageControls from "./carriageControls.js";
import carriageAsignedControls from "./asignCarriageControls.js";
import avlControls from "./avl.js";
import movementControls from "./movementControls.js";
import errControls from "./err.js";
import statisticsControls from "./statistics.js";
import { rootCertificates } from "tls";
import tdaTruckControls from "./tdaTrucks.js";
import tdaServiceControls from "./tdaServices.js";
import tdaMovements from "./tdaMovements.js";
import tdaConsumition from "./tdaConsumition.js";
import tripsControls from "./tripsControls.js";
import landingControls, { RUTAS_PUBLICAS } from "./landingControls.js";

const router = express.Router();


//Routes
//Backend
    

router.get("/login",LoginControls.login);
router.post("/loginCheck",LoginControls.LoginCheck);
router.get("/sessionend",LoginControls.closeSession);
router.get("/adminuser",LoginControls.adminUser);


router.post("/users/new",userControls.insert)
router.get("/users/delete/:id",userControls.delete)
router.post("/users/password/:id",userControls.changePassword)

router.get("/tdcontrols/get",tdControls.get)


router.post("/tdcontrols/save",tdControls.save)
router.get("/tdcontrols/search",tdControls.search)
router.post("/tdcontrols/delete/:id",tdControls.delete)
router.post("/tdcontrols/update/:id",tdControls.update)
router.post("/tdcontrols/update-billing/:id",tdControls.updateBilling)


router.post("/avControls/save",avControls.save)
router.get("/avControls/delete/:id",avControls.delete)
router.get("/avControls2/update/:id/:av_list",avControls.update2)
router.post("/avControls/CP/:id/:av_list",avControls.changePosition)
router.post("/avControls/MSG/:id",avControls.addExtraNote)
router.get("/avControls/RMSG/:id",avControls.RemoveExtraNote)




router.get("/clients",clientControls.get)
router.post("/clients/new",clientControls.create)
router.post("/clients/update/:id",clientControls.update)
router.get("/clients/delete/:id",clientControls.delete)


router.get("/carriage/get",carriageControls.get)
router.post("/carriage/new",carriageControls.create)
router.get("/carriage/delete/:id",carriageControls.delete)
router.post("/carriage/update/:id",carriageControls.update)


router.post("/ascarriage/new",carriageAsignedControls.create);
router.get("/ascarriage/delete/:id/:page",carriageAsignedControls.delete);
router.get("/ascarriage/changestatus/:id/:status/:page",carriageAsignedControls.update);
router.post("/ascarriage/update-carriage/:id/:page",carriageAsignedControls.updateChangeCarriage)
router.get("/ascarriage/search",carriageAsignedControls.search)


router.get("/movements-main/delete-movement/:id/:next",movementControls.deleteMovement)
router.get("/momements-main/update-pending/:id",movementControls.updatePendingPosition)
router.post("/movements-main/insert-await-list",movementControls.insertPaymentReq)

router.post("/movements-main/insert-future-list",movementControls.insertMovementFuture)
router.post("/movements-main/insert-daily-spend",movementControls.insertDailySpend)
router.post("/movements-main/insert-withdrawal",movementControls.insertWithdrawal)


router.get("/movements-main/futureTomorroy",movementControls.getMovementFutureTomorroy)
router.get("/movements-main/futureToday",movementControls.getMovementFutureToday)
router.post("/movements-main/giveAdvg",movementControls.asCarriagesGiveAdvg)
router.get("/movements-main/deleteAdvg/:id",movementControls.asCarriagesRemoveAdg)
router.get("/movements-main/change-status-finish/:id/:next",movementControls.changeStatus)
router.get("/movements-main/history-data",movementControls.getMovementsData)

router.get("/movements-main/daily-movements-count",movementControls.countDailyMovemet)
router.get("/movements-main/future-movements-by-day",movementControls.futureMovementsByPayDay);

router.post("/err/post",errControls.manage)

router.get("/stadists-main/carriages",statisticsControls.carriages)
router.get("/stadists-main/clients",statisticsControls.client)
router.get("/stadists-main/carriages-by-sucursal",statisticsControls.sucursal)

router.get("/available_list",avlControls.get)
router.post("/available_list/save",avlControls.save)
router.get("/available_list/delete/:id",avlControls.delete)



//Landing pública (vista principal) + SEO
router.get("/",landingControls.home)
for (const ruta of RUTAS_PUBLICAS) router.get(ruta, landingControls.pagina(ruta))
router.get("/sucursales/:slug",landingControls.sucursal)
router.get("/transporte-de-granos/:slug",landingControls.provincia)
router.post("/contacto",landingControls.contacto)
router.get("/robots.txt",landingControls.robots)
router.get("/sitemap.xml",landingControls.sitemap)
router.get("/site.webmanifest",landingControls.manifest)

//Frontend (sistema)
router.get("/panel",frontendControls.home)
router.get("/available",frontendControls.available)
router.get("/carriage",frontendControls.carriages)
router.get("/ascarriage/:page",frontendControls.asCarriage)
router.get("/users",frontendControls.users)
router.get("/truckdrivers/:page",frontendControls.truckDrivers)
router.get("/statistics-main",statisticsControls.main)
router.get("/lists",frontendControls.lists)

router.get("/movements-main/calendar",movementControls.calendar)


router.get("/movements-main",movementControls.main)

router.get("/movements-main/pending",movementControls.pending)

router.get("/movements-main/future",movementControls.futureMovements)

router.get("/movements-main/future",movementControls.futureMovements)


router.get("/movements-main/daily-spend",movementControls.dailySpendMovement)

router.get("/movements-main/ascarriages",movementControls.asCarriages)

router.get("/movements-main/withdrawal",movementControls.withdrawal)

router.get("/movements-main/history-movement",movementControls.getMovements)

router.get("/billing",frontendControls.billing)


router.get("/tda",frontendControls.tda)

router.get("/tda/service",frontendControls.tdaService)
router.get("/tda/movements",frontendControls.tdaMovements)
router.get("/tda/consumition",frontendControls.tdaConsumition)
router.get("/tda/trucks",frontendControls.tdaTrucks)

router.get("/tda/trucks/get",tdaTruckControls.get)
router.post("/tda/trucks/delete/:id",tdaTruckControls.delete)
router.post("/tda/trucks/update/:id",tdaTruckControls.update)
router.post("/tda/trucks/save",tdaTruckControls.save)

router.get("/tda/service/get",tdaServiceControls.get)
router.post("/tda/service/save",tdaServiceControls.save)
router.post("/tda/service/delete/:id",tdaServiceControls.delete)
router.get("/tda/service/update/status/:id/:status",tdaServiceControls.updateStatus)
router.post("/tda/service/result/:id",tdaServiceControls.setResult)
router.post("/tda/service/expenses/:id",tdaServiceControls.setExpenses)
router.post("/tda/service/identifier/:id",tdaServiceControls.setIdentifier)
router.get("/tda/service/truck/:id",frontendControls.tdaServiceByTruck)


router.get("/tda/movement/acount/get",tdaMovements.getAcounts)
router.post("/tda/movement/acount/save",tdaMovements.saveAcount)
router.post("/tda/movement/acount/update/:id",tdaMovements.updateAcount)
router.get("/tda/movement/acount/search",tdaMovements.searchAcount)


router.get("/tda/movement/operation/get/:id/:initial_date/:finish_date",tdaMovements.getOperations)
router.post("/tda/movement/operation/save/:id",tdaMovements.saveOperations)
router.post("/tda/movement/operation/delete/:id",tdaMovements.deleteOperations)
router.post("/tda/movement/operation/update/:id",tdaMovements.updateOperation)

router.get("/tda/movement/operation",frontendControls.tdaOperation)
router.get("/tda/movement/operation/search",frontendControls.tdaOperationSearch)

router.get("/tda/consumition/get",tdaConsumition.getConsumition);
router.post("/tda/consumition/save",tdaConsumition.saveConsumition);
router.post("/tda/consumition/update/:id",tdaConsumition.updateConsumition);
router.post("/tda/consumition/delete/:id",tdaConsumition.deleteConsumition);
router.get("/tda/consumition/truck/:id",frontendControls.tdaConsumitionByTruck);

router.get("/trips",tripsControls.main);
router.post("/trips/save",tripsControls.save);
router.post("/trips/update/:id",tripsControls.update);
router.post("/trips/settle/:id",tripsControls.settle);
router.post("/trips/reject/:id",tripsControls.reject);
router.post("/trips/unreject/:id",tripsControls.unreject);
router.post("/trips/settle-all/:user",tripsControls.settleAll);
router.get("/trips/pending/:user",tripsControls.pending);
router.post("/trips/delete/:id",tripsControls.delete);











// Lo que no coincide con ninguna ruta lo atiende la página 404 (ver index.js)


export default router;