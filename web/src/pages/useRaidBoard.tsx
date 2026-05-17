import { useEffect, useState } from "react";
import type { Raid } from "../types";

export function useRaidBoard(raidId: string) {
    const [raid, setRaid] = useState<Raid | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`${import.meta.env.VITE_API_BASE_URL}/raids/${raidId}`)
            .then(res => res.json())
            .then((data: Raid) => {
                setRaid(data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, [raidId]);

    return { raid, loading };
}