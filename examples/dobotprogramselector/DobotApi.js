import {fetchJson} from "../../src/utils/js-util.js";
import urlJoin from "url-join";

export default class DobotApi {
	constructor(url) {
		//console.log("Dobot url: "+url);
		this.url=url;
	}

	async read(registerAddress) {
		return (await fetchJson(urlJoin(this.url,registerAddress))).data[0];
	}

	async write(registerAddress, value) {
		await fetchJson(urlJoin(this.url,registerAddress),{method: "POST", body: JSON.stringify(value)});
	}

	async getStatus() {
		let data=await Promise.all([
			this.read("403096"),
			this.read("100001"),
			this.read("100002")
		]);

		let status;
		if (data[1] && !data[2])
			status="running";

		if (!data[1] && data[2])
			status="ready";

		return ({
			program: data[0],
			status,
		});
	}

	async start(programNumber) {
		await this.write("403096",programNumber);
		await new Promise(r=>setTimeout(r,100));
		await this.write("000001",true);
		await new Promise(r=>setTimeout(r,100));
		await this.write("000001",false);
		//console.log(await this.getStatus());
		let status=await this.getStatus();
		while (status.status!="running") {
			await new Promise(r=>setTimeout(r,100));
			status=await this.getStatus();
		}
	}

	async stop() {
		await this.write("000002",true);
		await new Promise(r=>setTimeout(r,100));
		//console.log("writing false");
		await this.write("000002",false);
		//console.log("done writing");
		let status=await this.getStatus();
		while (status.status!="ready") {
			await new Promise(r=>setTimeout(r,100));
			status=await this.getStatus();
		}
	}
}