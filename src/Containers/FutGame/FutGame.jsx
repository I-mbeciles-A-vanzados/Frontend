import { useUserContext } from '../../Context/createContext';
import { useFutGameWSocket } from '../../Context/createContext';

import FutGameLayout from "./Components/FutGameLayout";

export default function Partido() {
    const { clubInfo, behaviors } = useUserContext();
    const { clubDer, clubIzq } = useFutGameWSocket();

    return (
        <FutGameLayout
            clubDer = {clubDer}
            clubIzq = {clubIzq}
            comportamientos = {behaviors}
            currentClubId = {clubInfo.id}
        />
    );
}