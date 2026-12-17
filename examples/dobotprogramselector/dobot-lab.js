import DobotApi from "./DobotApi.js";

let dobot=new DobotApi("http://localhost:5173/webmodbus/192.168.5.1/1");

//console.log(await dobot.getStatus());
await dobot.start(2);
console.log("started...");
await new Promise(r=>setTimeout(r,5000));
await dobot.stop();
