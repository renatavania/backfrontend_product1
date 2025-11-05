import express from 'express';
import 'dotenv/config';
import helmet from 'helmet';
import morgan from 'morgan';
import cors from 'cors';
import ProductRouter from './src/routes/productRouter.js';
import UserRouter from './src/routes/userRouter.js';
import AuthRouter from './src/routes/authRouter.js';

const app = express();
const port = process.env.PORT || 8080;

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Security middleware
app.use(cors({
  origin: ['http://localhost:3000'],
  methods: ['GET', 'POST', 'PUT', 'DELETE']
}));
app.use(helmet());


// Routes
app.use('/products', ProductRouter);
app.use('/user', UserRouter);
app.use('/auth', AuthRouter);

app.get('/', (req, res) => {
  res.send('Welcome to API Backend — Server is running 🚀');
});

app.listen(port, () => {
  console.log(`Server running at: http://localhost:${port}`);
});
