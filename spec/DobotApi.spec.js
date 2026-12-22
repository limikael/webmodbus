import WebModbusServer from "../src/server/WebModbusServer.js";
import {modbusInitializeServer, modbusCreateMockHandlers, modbusCloseServer} from "../src/utils/modbus-util.js";
import DobotApi from "../examples/dobotprogramselector/DobotApi.js";

describe("DobotApi",()=>{
	it("works",async ()=>{
		let registers={100001: true, 100002: false, 403096: 123};
		let modbusServer=await modbusInitializeServer(modbusCreateMockHandlers(registers),{port: 8502});

		let webModbusServer=new WebModbusServer({pathname: "webmodbus"});
		await webModbusServer.listen(8080);

		let dobot=new DobotApi("http://localhost:8080/webmodbus/localhost:8502/1/");

		let status=await dobot.getStatus();
		expect(status).toEqual({ program: 123, status: 'running' });

		let stopPromise=dobot.stop();
		expect(registers[2]).toEqual(undefined);
		await new Promise(r=>setTimeout(r,50));
		expect(registers[2]).toEqual(true);
		await new Promise(r=>setTimeout(r,200));
		//console.log("checking...");
		expect(registers[2]).toEqual(false);
		await new Promise(r=>setTimeout(r,100));

		registers[100001]=false;
		registers[100002]=true;

		await stopPromise;

		let startPromise=dobot.start(321);
		registers[100001]=true;
		registers[100002]=false;
		await startPromise;

		expect(registers[403096]).toEqual(321);

		//console.log(status);

		await webModbusServer.close();
		await modbusCloseServer(modbusServer);
	});
});