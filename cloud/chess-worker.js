import {Chess} from 'chess.js'
import {strategy} from './chess-ai.js'
self.onmessage=({data:{fen,level}})=>self.postMessage(strategy(new Chess(fen),level))
