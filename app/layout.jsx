import './globals.css';import './heritage.css';import Header from '../components/Header';import Footer from '../components/Footer';
export const metadata={title:{default:'Lucknow Travels | Car Rental & Travel Agency',template:'%s | Lucknow Travels'},description:'Lucknow Travels offers car rental, bus booking, air ticketing, railway reservation and package tours in Hazratganj and Husainabad, Lucknow.'};
export default function RootLayout({children}){return <html lang="en"><body><Header/>{children}<Footer/></body></html>}
