import express from 'express'
import { authenticationController, userController } from './modules';
import { globalErrorHandling } from './middleware';
import { bootstrapDB } from './DB/connection.db';
import { PORT } from './config';
import cors from 'cors'
import helmet from "helmet";
import { corsOptions } from './common/utils/cors';
// **************** express ************

const app: express.Application = express()
app.use(express.json());


// **************** express ************

app.use(helmet(), cors(corsOptions()), (req, res, next) => {

    next()
})



// **************** Mongoose ************

bootstrapDB(app, PORT)

// **************** Mongoose ************



// **************** API ************

app.get('/', (req, res) => res.send('Welcome To Our Social API'))
app.use('/auth', authenticationController)
app.use('/user', userController)

// **************** API ************






// Routing Error
app.all('/*dummy', (req: express.Request, res: express.Response) => {
    res.status(404).json({ message: 'Not Found Routes' })
})

// Error MiddleWare
app.use(globalErrorHandling)