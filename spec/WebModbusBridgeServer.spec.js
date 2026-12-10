import ModbusRTU from "modbus-serial";
import {awaitEvent} from "../src/utils/js-util.js";
import WebModbusBridgeServer from "../src/server/WebModbusBridgeServer.js";
import WebModbus from "../src/client/WebModbus.js";

describe("WebModbusBridgeServer",()=>{
	it("works",async ()=>{
		let modbusServer=new ModbusRTU.ServerTCP({
			getHoldingRegister: addr=>{
				switch (addr) {
				case 0: return 1234;
				case 3095: return 5678;
				}
				console.log("getting holding reg: "+addr);
				return 0x1234
			}
		},{
			host: "0.0.0.0",
			port: 1502,
			unitID: 1,
			debug: true
		});

		await awaitEvent(modbusServer,"initialized");

		let bridgeServer=new WebModbusBridgeServer({/*log: console.log*/});
		await bridgeServer.listen(8080);

		let ms=new WebModbus("ws://localhost:8080/localhost:1502/1",{/*log:console.log*/});
		await awaitEvent(ms,"open");

		expect(await ms.read(400001)).toEqual(1234);
		expect(await ms.read("400001")).toEqual(1234);
		expect(await ms.read(403096)).toEqual(5678);
	});
});