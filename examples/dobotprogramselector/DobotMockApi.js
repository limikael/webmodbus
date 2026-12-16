export default class DobotMockApi {
	constructor() {
		this.status="ready";
		this.program=0;
	}

	async getStatus() {
		await new Promise(r=>setTimeout(r,1000));

		return ({
			status: this.status,
			program: this.program
		});
	}

	async start(program) {
		console.log("start: "+program);
		await new Promise(r=>setTimeout(r,1000));

		this.program=program;
		this.status="running";
	}

	async stop() {
		await new Promise(r=>setTimeout(r,1000));

		this.status="ready";
	}
}