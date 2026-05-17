import { useParams } from "react-router";
import { useRaidBoard } from "./useRaidBoard";
import { RaidBoard as Presentation } from "./RaidBoard";

export function RaidBoardContainer() {
    const { id } = useParams<{ id: string }>();

    const { raid, loading } = useRaidBoard(id);

    if (loading) {
        return <div>Loading...</div>;
    }

    if (!raid) {
        return <div>Raid not found</div>;
    }

    return (
        <Presentation raid={raid} />
    );
}