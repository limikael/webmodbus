import {WebSocketServer} from "ws";
import {awaitEvent, pathSplit} from "../utils/js-util.js";
import ModbusRTU from "modbus-serial";

class WebModbusBridgeClient {
	constructor(ws, request, server) {
		this.ws=ws;
		this.request=request;
		this.server=server;

		this.init();
		this.ws.addEventListener("message",this.handleMessage);
	}

	handleMessage=async ev=>{
		let data=JSON.parse(ev.data);
		let result;
		switch (data.method) {
			case "read":
				result=await this.handleRead(data);
				break;
		}

		this.ws.send(JSON.stringify({
			id: data.id,
			result
		}));
	}

	handleRead=async ({address})=>{
		address=Number(address);
		this.server.log("read from: "+address);

		if (address>=400001) {
			let holdingRegisterAddress=address-400001;
			let res=await this.modbusClient.readHoldingRegisters(holdingRegisterAddress,1);
			return res.data[0];
		}
	}

	async init() {
		let parts=pathSplit(this.request.url);
		let serverParts=parts[0].split(":");
		let host=serverParts[0];
		let port=serverParts[1];
		if (!port)
			port=502;

		let clientId=parts[1];
		if (!clientId)
			clientId=1;

		this.modbusClient=new ModbusRTU();
		await this.modbusClient.connectTCP(host,{port});
		this.server.log("connected to remote modbus");
		this.modbusClient.setID(clientId);

		this.ws.send(JSON.stringify({event: "open"}));
	}

	async close() {
		await this.modbusClient.close();
	}
}

export default class WebModbusBridgeServer {
	constructor({port, log}={}) {
		this.port=port;
		this.log=log;
		if (!this.log)
			this.log=()=>{};

		this.connections=[];
	}

	async listen(port) {
		if (port)
			this.port=port

		this.wss=new WebSocketServer({port: this.port});
		this.wss.on("connection",this.handleConnection);
		await awaitEvent(this.wss,"listening");
	}

	handleConnection=async (ws, request)=>{
		let connection=new WebModbusBridgeClient(ws,request,this);
		this.connections.push(connection);
	}

	async close() {
		for (let connection of this.connections)
			await connection.close();

		await this.wss.close();
	}
}