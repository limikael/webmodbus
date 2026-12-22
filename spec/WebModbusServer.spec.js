import WebModbusServer from "../src/server/WebModbusServer.js";
import {modbusInitializeServer, modbusCreateMockHandlers, modbusCloseServer} from "../src/utils/modbus-util.js";
import {fetchJson} from "../src/utils/js-util.js";

describe("WebModbusServer",()=>{
	it("works",async ()=>{
		let registers={400001:1234,400002:4567};
		let modbusServer=await modbusInitializeServer(modbusCreateMockHandlers(registers),{port: 8502});

		let webModbusServer=new WebModbusServer({pathname: "webmodbus"});
		await webModbusServer.listen(8080);

		let response=await fetch("http://localhost:8080/webmodbus/localhost:8502/1/400001");
		let data=await response.json();
		expect(data).toEqual({data:[1234]});

		response=await fetch("http://localhost:8080/webmodbus/localhost:8502/1/400002");
		data=await response.json();
		expect(data).toEqual({data:[4567]});

		response=await fetch("http://localhost:8080/webmodbus/localhost:8502/1/400002",{
			method: "POST",
			body: "555"
		});

		response=await fetch("http://localhost:8080/webmodbus/localhost:8502/1/400002");
		data=await response.json();
		expect(data).toEqual({data:[555]});

		await webModbusServer.close();
		await modbusCloseServer(modbusServer);
	});

	it("again",async ()=>{
		let registers={400001:1234,400002:4567,1:false,2:true,300005: 888,100008: true};
		let modbusServer=await modbusInitializeServer(modbusCreateMockHandlers(registers),{port: 8502});

		let webModbusServer=new WebModbusServer({pathname: "webmodbus"});
		await webModbusServer.listen(8080);

		let v=await fetchJson("http://localhost:8080/webmodbus/localhost:8502/1/400001");
		expect(v).toEqual({data:[1234]});

		v=await fetchJson("http://localhost:8080/webmodbus/localhost:8502/1/400002");
		expect(v).toEqual({data:[4567]});

		v=await fetchJson("http://localhost:8080/webmodbus/localhost:8502/1/000001");
		expect(v).toEqual({data:[false]});

		v=await fetchJson("http://localhost:8080/webmodbus/localhost:8502/1/000002");
		expect(v).toEqual({data:[true]});

		v=await fetchJson("http://localhost:8080/webmodbus/localhost:8502/1/300005");
		expect(v).toEqual({data:[888]});

		v=await fetchJson("http://localhost:8080/webmodbus/localhost:8502/1/100008");
		expect(v).toEqual({data:[true]});

		await fetchJson("http://localhost:8080/webmodbus/localhost:8502/1/000001",{method: "POST",body: "true"});
		expect(registers[1]).toEqual(true);

		await webModbusServer.close();
		await modbusCloseServer(modbusServer);
	});

});