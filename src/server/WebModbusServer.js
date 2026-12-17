import {awaitEvent, pathSplit, jsonEq} from "../utils/js-util.js";
import ModbusRTU from "modbus-serial";
import {createRequestListener} from '@mjackson/node-fetch-server';
import * as http from 'node:http';
import {modbusRead, modbusWrite} from "../utils/modbus-util.js";

export default class WebModbusServer {
	constructor({pathname}) {
		this.pathname=pathname;
	}

	async readSingleRegister([hostAndPort, deviceId, registerAddress]) {
		let [host,port]=hostAndPort.split(":");
		if (!port)
			port=502;

		let modbusClient=new ModbusRTU();
		modbusClient.setID(deviceId);
		await modbusClient.connectTCP(host,{port});
		let value=await modbusRead(modbusClient,registerAddress);
		await modbusClient.close();

		return value;
	}

	async writeSingleRegister([hostAndPort, deviceId, registerAddress], value) {
		let [host,port]=hostAndPort.split(":");
		if (!port)
			port=502;

		let modbusClient=new ModbusRTU();
		modbusClient.setID(deviceId);
		await modbusClient.connectTCP(host,{port});
		await modbusWrite(modbusClient,registerAddress,value);
		//let newValue=await modbusRead(modbusClient,registerAddress);
		await modbusClient.close();

		//return Number(newValue);
		return {};
	}

	fetch=async (request)=>{
		let argv=pathSplit(new URL(request.url).pathname);
		let thisPathnameParts=pathSplit(this.pathname);

		//console.log("req...",argv,this.pathname);

		if (!jsonEq(thisPathnameParts,argv.slice(0,thisPathnameParts.length)))
			return;

		argv=argv.slice(thisPathnameParts.length);

		try {
			let response;
			if (argv.length==3 && request.method=="GET")
				response=await this.readSingleRegister(argv);

			else if (argv.length==3 && request.method=="POST")
				response=await this.writeSingleRegister(argv,await request.json());

			else
				throw new Error("Not found.");

			return Response.json(response);
		}

		catch (e) {
			console.log(e);
			return new Response(e.message,{status: 500});
		}
	}

	async listen(port) {
		this.server=http.createServer(createRequestListener(request=>this.fetch(request)));
		await new Promise((resolve,reject)=>{
			this.server.listen(port, err=>{
				if (err)
					return reject(err);

				resolve();
			});
		});
	}

	async close() {
		if (this.server) {
			await new Promise((resolve,reject)=>{
				this.server.close(err=>{
					if (err)
						return reject(err);

					resolve();
				});
			});
		}
	}
}