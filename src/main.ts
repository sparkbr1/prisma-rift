import './styles/main.css';
import { PrismaRiftApp } from './ui/app';

const appRoot = document.getElementById('app');
if (appRoot) {
  new PrismaRiftApp(appRoot);
}
