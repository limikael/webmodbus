import {promisify} from "node:util";
import ModbusRTU from "modbus-serial";
import {awaitEvent} from "./js-util.js";

export async function modbusRead(modbusClient, address) {
	address=Number(address);
	let res;
	if (address>=400001) {
		res=await modbusClient.readHoldingRegisters(address-400001,1);
	}

	else if (address>=300001) {
		res=await modbusClient.readInputRegisters(address-300001,1);
	}

	else if (address>=100001) {
		res=await modbusClient.readDiscreteInputs(address-100001,1);
	}

	else {
		res=await modbusClient.readCoils(address-1,1);
	}

	return res.data.slice(0,1);
}

export async function modbusReadSingle(modbusClient, address) {
	let data=await modbusRead(modbusClient,address);
	return data[0];
}

export async function modbusWrite(modbusClient, address, value) {
	address=Number(address);
	if (address>=400001) {
		await modbusClient.writeRegister(address-400001,value);
	}

	else {
		if (typeof value!="boolean")
			throw new Error("Coil value must be boolean");

		await modbusClient.writeCoil(address-1,value);
	}
}

export async function modbusCloseServer(modbusServer) {
	await promisify(modbusServer.close.bind(modbusServer))();
	await new Promise(r=>setTimeout(r,100));
}

export function modbusCreateMockHandlers(registers={}) {
	let handlers={
		getHoldingRegister: (addr, unitId)=>registers[Number(addr)+400001],
	    setRegister: (addr, value, unitID)=>registers[Number(addr)+400001]=value,
	    getCoil: (addr, unitId)=>registers[Number(addr)+1],
	    setCoil: (addr, value, unitId)=>registers[Number(addr)+1]=value,
	    getDiscreteInput: (addr, unitId)=>registers[Number(addr)+100001],
	    getInputRegister: (addr, unitId)=>registers[Number(addr)+300001],
	};

	return handlers;
}

export async function modbusInitializeServer(handlers, options={}) {
	let modbusServer=new ModbusRTU.ServerTCP(handlers,{port: 8502});
	await awaitEvent(modbusServer,"initialized",{rejectOn: "serverError"});

	return modbusServer;	
}