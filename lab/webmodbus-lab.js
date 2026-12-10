import WebModbusBridgeServer from "../src/server/WebModbusBridgeServer.js";
import WebModbus from "../src/client/WebModbus.js";
import {awaitEvent} from "../src/utils/js-util.js";

let bridgeServer=new WebModbusBridgeServer({/*log: console.log*/});
await bridgeServer.listen(8502);

let ms=new WebModbus("ws://localhost:8502/localhost:502/1",{/*log:console.log*/});
await awaitEvent(ms,"open");

console.log(await ms.read(403096));

ms.close();
await bridgeServer.close();