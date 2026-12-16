import React, {useLayoutEffect, useRef, useState} from "react";

export function Full({w, h, children}) {
    const container = useRef(null);
    const [scale, setScale] = useState(1);

    useLayoutEffect(() => {
        const element = container.current;

        const resize = () => {
            const width = element.clientWidth;
            const height = element.clientHeight;

            setScale(Math.min(width / w, height / h));
        };

        const observer = new ResizeObserver(resize);
        observer.observe(element);
        resize();

        return () => observer.disconnect();
    }, [w, h]);

    return (
        <div ref={container} style={{
            position: "fixed",
            inset: 0,
            overflow: "hidden"
        }}>
            <div style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: w,
                height: h,
                transform: `translate(-50%, -50%) scale(${scale})`,
                transformOrigin: "center"
            }}>
                {children}
            </div>
        </div>
    );
}

/*export function Full({w, h, children}) {
    const container = useRef(null);
    const [scale, setScale] = useState(1);

    useLayoutEffect(() => {
        const element = container.current;

        const resize = () => {
            const {width, height} = element.getBoundingClientRect();

            setScale(Math.min(width / w, height / h));
        };

        const observer = new ResizeObserver(resize);
        observer.observe(element);
        resize();

        return () => observer.disconnect();
    }, [w, h]);

    return (
<div ref={container} style={{
    position: "fixed",
    left: 0,
    top: 0,
    width: "100dvw",
    height: "100dvh",
    overflow: "hidden",
    display: "grid",
    placeItems: "center"
}}>
            <div style={{
                width: w,
                height: h,
                flexShrink: 0,
                transform: `scale(${scale})`,
                transformOrigin: "center"
            }}>
                {children}
            </div>
        </div>
    );
}*/