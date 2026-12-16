import React, {useState} from 'react';
import ReactDOM from 'react-dom/client';
import {MantineProvider, createTheme} from '@mantine/core';
import '@mantine/core/styles.css';
import "./index.css";
import ProgramSelector from "./ProgramSelector.jsx";
import {Full} from "./react-util.jsx";

function App() {
	return (<div>hello</div>);
}

const theme = createTheme({
  primaryColor: "blue",
  autoContrast: true,
  luminanceThreshold: 0.3,
});

ReactDOM.createRoot(document.getElementById('root')).render(
	/*<React.StrictMode>
		<ModscribeProvider url="ws://localhost:5173/modscribe">
			<App />
		</ModscribeProvider>
	</React.StrictMode>*/

	<React.StrictMode>
		<MantineProvider forceColorScheme="dark" theme={theme}>
			<Full w={640} h={360}>
				<ProgramSelector />
			</Full>
		</MantineProvider>
	</React.StrictMode>
);