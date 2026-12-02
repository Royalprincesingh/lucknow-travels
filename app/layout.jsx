import './globals.css';import './heritage.css';import Header from '../components/Header';import Footer from '../components/Footer';
export const metadata={title:{default:'Lucknow Travel | Car Rental & Taxi Enquiries',template:'%s | Lucknow Travel'},description:'Request local, outstation and airport taxi quotes from Lucknow Travel in Hazratganj, Lucknow.'};
export default function RootLayout({children}){return <html lang="en"><body><Header/>{children}<Footer/></body></html>}
