import {fetchJson} from "../../src/utils/js-util.js";
import urlJoin from "url-join";

export default class DobotApi {
	constructor(url) {
		console.log("Dobot url: "+url);
		this.url=url;
	}

	async getStatus() {
		let data=await Promise.all([
			fetchJson(urlJoin(this.url,"403096")),
			fetchJson(urlJoin(this.url,"100001")),
			fetchJson(urlJoin(this.url,"100002")),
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
		await fetchJson(urlJoin(this.url,"403096"),{method: "POST", body: String(programNumber)});
		await new Promise(r=>setTimeout(r,100));
		await fetchJson(urlJoin(this.url,"000001"),{method: "POST", body: "true"});
		await new Promise(r=>setTimeout(r,100));
		await fetchJson(urlJoin(this.url,"000001"),{method: "POST", body: "false"});
		//console.log(await this.getStatus());
		let status=await this.getStatus();
		while (status.status!="running") {
			await new Promise(r=>setTimeout(r,100));
			status=await this.getStatus();
		}
	}

	async stop() {
		await fetchJson(urlJoin(this.url,"000002"),{method: "POST", body: "true"});
		await new Promise(r=>setTimeout(r,100));
		await fetchJson(urlJoin(this.url,"000002"),{method: "POST", body: "false"});
		let status=await this.getStatus();
		while (status.status!="ready") {
			await new Promise(r=>setTimeout(r,100));
			status=await this.getStatus();
		}
	}
}