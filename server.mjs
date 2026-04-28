import { serve } from 'srvx/node'
import handler from './dist/server/server.js'

serve(handler)
