
import {
  ParkingSquare,
  MapPin,
  CarFront,
  CalendarDays,
  CreditCard,
  BarChart3,
  ShieldCheck,
  Heart
} from 'lucide-react'

import './About.css'

function About() {
  const features = [
    {
      icon: MapPin,
      title: 'Multi-Location Management',
      description: 'Manage multiple parking locations from one centralized platform.'
    },
    {
      icon: ParkingSquare,
      title: 'Parking Slot Management',
      description: 'Monitor parking slot availability and occupancy.'
    },
    {
      icon: CarFront,
      title: 'Vehicle Management',
      description: 'Manage registered vehicles and their parking activities.'
    },
    {
      icon: CalendarDays,
      title: 'Booking Management',
      description: 'Create and manage parking reservations easily.'
    },
    {
      icon: CreditCard,
      title: 'Payment Management',
      description: 'Track parking payments and transaction records.'
    },
    {
      icon: BarChart3,
      title: 'Dashboard Analytics',
      description: 'View parking statistics and business performance.'
    }
  ]

  return (
    <div className="about-page">

      <div className="about-hero">
        <div className="about-logo">
          <ParkingSquare size={35} />
        </div>

        <span className="about-tag">SMART PARKING SOLUTION</span>

        <h1>About ParkEase</h1>

        <p>
          A smart and centralized parking management system
          designed to simplify parking operations across
          multiple locations.
        </p>
      </div>

      <div className="about-section">
        <h2>What is ParkEase?</h2>

        <p>
          ParkEase is a MERN stack based parking management
          application that helps parking operators manage
          locations, parking slots, vehicles, bookings,
          parking records and payments through a single dashboard.
        </p>
      </div>

      <div className="about-section">
        <h2>Key Features</h2>

        <div className="about-features">
          {features.map((feature) => {
            const Icon = feature.icon

            return (
              <div className="about-feature-card" key={feature.title}>
                <div className="about-feature-icon">
                  <Icon size={23} />
                </div>

                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </div>
            )
          })}
        </div>
      </div>

      <div className="about-tech">
        <h2>Technology Stack</h2>

        <div className="tech-list">
          <span>MongoDB</span>
          <span>Express.js</span>
          <span>React.js</span>
          <span>Node.js</span>
        </div>
      </div>

      <div className="about-credit">
        <Heart size={18} fill="currentColor" />
        <h3>Made with love by Qutbuddin</h3>
        <p>ParkEase – Smart Parking Management System</p>
        <span>Version 1.0</span>
      </div>

    </div>
  )
}

export default About
