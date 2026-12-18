import { faBusSimple } from "@fortawesome/free-solid-svg-icons";
import { PlainUser, User } from "../db/schema";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

export default function UserDetails({ data }: { data: PlainUser }) {
    console.log(data)
    return <>
        <h2 className="font-medium text-4xl font-round mb-2 text-blue">{data.username}</h2>
        User created on {new Date(data.createdAt || Date.now()).toLocaleDateString()}
        <h3 className="font-medium text-2xl font-round mb-2 text-blue">Statistics</h3>
        <div className="text-xl"><span className="text-blue font-medium">{data.gamesPlayed}</span> games played</div>
        <div className="text-md">
            <span className="text-blue font-medium">{data.gamesWon}</span> won<span className="rounded h-full font-60 font-bold inline-block mx-2">|</span>
            <span className="text-blue font-medium">{data.gamesLost}</span> lost<span className="rounded h-full font-60 font-bold inline-block mx-2">|</span>
            <span className="text-blue font-medium">{data.gamesPlayed! - data.gamesLost! - data.gamesWon!}</span> quit<span className="rounded h-full font-60 font-bold inline-block mx-2">|</span>
            <span className="text-blue font-medium">{Math.round(data.gamesWon! / (data.gamesPlayed || 1) * 100)}% </span> win rate
        </div>
        <div className="text-xl mt-4"><span className="text-blue font-medium">{data.amountWon! - data.amountLost!}</span><FontAwesomeIcon className="text-blue" size="xs" icon={faBusSimple}></FontAwesomeIcon> total gain</div>
        <div className="text-md">
            <span className="text-blue font-medium">{data.amountWon}</span><FontAwesomeIcon className="text-blue" size="sm" icon={faBusSimple}></FontAwesomeIcon> won<span className="rounded h-full font-60 font-bold inline-block mx-2">|</span>
            <span className="text-blue font-medium">{data.amountLost}</span><FontAwesomeIcon className="text-blue" size="sm" icon={faBusSimple}></FontAwesomeIcon> lost<span className="rounded h-full font-60 font-bold inline-block mx-2">|</span>
            <span className="text-blue font-medium">{data.amountBet! - data.amountWon! - data.amountLost!}</span><FontAwesomeIcon className="text-blue" size="sm" icon={faBusSimple}></FontAwesomeIcon> bet and quit
        </div>
    </>
}