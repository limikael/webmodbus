import {ResolvablePromise} from "../utils/js-util.js";

export default class WebModbus extends EventTarget {
	constructor(url,{log}={}) {
		super();
		this.log=log;
		if (!this.log)
			this.log=()=>{};

		this.nextId=1;
		this.callPromises={};

		this.ws=new WebSocket(url);
		this.ws.addEventListener("open",()=>{
			this.log("ws opened");
		});

		this.ws.addEventListener("message",ev=>{
			let data=JSON.parse(ev.data);
			this.log("ws got message "+JSON.stringify(data));

			if (data.event=="open")
				this.dispatchEvent(new Event("open"));

			if (data.id) {
				let p=this.callPromises[data.id];
				delete this.callPromises[data.id];
				p.resolve(data.result);
			}
		});
	}

	read(address) {
		let id=this.nextId++;
		this.callPromises[id]=new ResolvablePromise();

		this.ws.send(JSON.stringify({
			method: "read",
			address: address,
			id: id
		}));

		return this.callPromises[id];
	}

	close() {
		this.ws.close();
		this.ws=undefined;
	}
}