import React, {useState} from 'react';
import ReactDOM from 'react-dom/client';
import {MantineProvider, createTheme} from '@mantine/core';
import '@mantine/core/styles.css';
import "./index.css";
import ProgramSelector from "./ProgramSelector.jsx";
import {Full} from "./react-util.jsx";
import DobotMockApi from "./DobotMockApi.js";

let dobot=new DobotMockApi();

ReactDOM.createRoot(document.getElementById('root')).render(
	<React.StrictMode>
		<MantineProvider forceColorScheme="dark" >
			<Full w={640} h={480}>
				<ProgramSelector dobot={dobot}/>
			</Full>
		</MantineProvider>
	</React.StrictMode>
);