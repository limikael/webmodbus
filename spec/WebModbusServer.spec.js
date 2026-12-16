import WebModbusServer from "../src/server/WebModbusServer.js";
import {modbusInitializeServer, modbusCreateMockHandlers, modbusCloseServer} from "../src/utils/modbus-util.js";

describe("WebModbusServer",()=>{
	it("works",async ()=>{
		let registers={0:1234,1:4567};
		let modbusServer=await modbusInitializeServer(modbusCreateMockHandlers(registers),{port: 8502});

		let webModbusServer=new WebModbusServer({pathname: "webmodbus"});
		await webModbusServer.listen(8080);

		let response=await fetch("http://localhost:8080/webmodbus/localhost:8502/1/400001");
		let text=await response.json();
		expect(text).toEqual(1234);

		response=await fetch("http://localhost:8080/webmodbus/localhost:8502/1/400002");
		text=await response.json();
		expect(text).toEqual(4567);

		response=await fetch("http://localhost:8080/webmodbus/localhost:8502/1/400002",{
			method: "POST",
			body: "555"
		});

		response=await fetch("http://localhost:8080/webmodbus/localhost:8502/1/400002");
		text=await response.json();
		expect(text).toEqual(555);

		await webModbusServer.close();
		await modbusCloseServer(modbusServer);
	});
});