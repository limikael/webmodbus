import { useState, useEffect } from "react";

export function useAsyncHandler(fn) {
    const [loading, setLoading] = useState(false);

    const onClick = async () => {
        setLoading(true);
        try {
            await fn();
        } finally {
            setLoading(false);
        }
    };

    return { loading, onClick };
}
