import {
    Badge,
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle
} from "@shared/ui"
import { AlertCircle, CheckCircle2, Circle, Clock } from "lucide-react"

export const StatusPage = () => {
  const services = [
    {
      name: "API Server",
      status: "operational",
      uptime: "99.98%",
      responseTime: "45ms",
      lastIncident: "None"
    },
    {
      name: "Database",
      status: "operational",
      uptime: "99.99%",
      responseTime: "12ms",
      lastIncident: "None"
    },
    {
      name: "CDN",
      status: "operational",
      uptime: "100%",
      responseTime: "8ms",
      lastIncident: "None"
    },
    {
      name: "Email Service",
      status: "operational",
      uptime: "99.95%",
      responseTime: "230ms",
      lastIncident: "None"
    },
    {
      name: "File Storage",
      status: "operational",
      uptime: "99.97%",
      responseTime: "67ms",
      lastIncident: "None"
    },
    {
      name: "Search Engine",
      status: "operational",
      uptime: "99.94%",
      responseTime: "124ms",
      lastIncident: "None"
    }
  ]

  const incidents = [
    {
      date: "2024-01-15",
      title: "Brief API slowdown",
      status: "resolved",
      duration: "12 minutes",
      description: "Some users experienced slower API response times. Issue was resolved by scaling up server resources."
    },
    {
      date: "2023-12-28",
      title: "Database maintenance",
      status: "scheduled",
      duration: "30 minutes",
      description: "Scheduled database optimization and backup. Service remained available with minimal performance impact."
    }
  ]

  const getStatusIcon = (status) => {
    switch (status) {
      case "operational":
        return <CheckCircle2 className="h-5 w-5 text-green-500" />
      case "degraded":
        return <AlertCircle className="h-5 w-5 text-yellow-500" />
      case "down":
        return <Circle className="h-5 w-5 text-red-500" />
      default:
        return <Clock className="h-5 w-5 text-gray-500" />
    }
  }

  const getStatusBadge = (status) => {
    switch (status) {
      case "operational":
        return <Badge className="bg-green-500">Operational</Badge>
      case "degraded":
        return <Badge className="bg-yellow-500">Degraded</Badge>
      case "down":
        return <Badge className="bg-red-500">Down</Badge>
      case "resolved":
        return <Badge variant="outline" className="border-green-500 text-green-500">Resolved</Badge>
      case "scheduled":
        return <Badge variant="outline" className="border-blue-500 text-blue-500">Scheduled</Badge>
      default:
        return <Badge variant="secondary">{status}</Badge>
    }
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      <div className="text-center mb-12">
        <div className="flex items-center justify-center gap-2 mb-4">
          <CheckCircle2 className="h-10 w-10 text-green-500" />
          <h1 className="text-4xl font-bold">System Status</h1>
        </div>
        <p className="text-lg text-muted-foreground">
          All systems operational
        </p>
        <p className="text-sm text-muted-foreground mt-2">
          Last updated: {new Date().toLocaleString()}
        </p>
      </div>

      <Card className="mb-8 bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800">
        <CardContent className="p-6">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-400" />
            <div>
              <h3 className="font-semibold text-green-900 dark:text-green-100">All Systems Operational</h3>
              <p className="text-sm text-green-700 dark:text-green-300">No incidents reported in the last 30 days</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="mb-12">
        <h2 className="text-2xl font-bold mb-6">Services</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map((service, index) => (
            <Card key={index}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{service.name}</CardTitle>
                  {getStatusIcon(service.status)}
                </div>
                <CardDescription>
                  {getStatusBadge(service.status)}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Uptime (30d)</span>
                  <span className="font-semibold">{service.uptime}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Avg Response</span>
                  <span className="font-semibold">{service.responseTime}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Last Incident</span>
                  <span className="font-semibold">{service.lastIncident}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold mb-6">Recent Incidents</h2>
        <div className="space-y-4">
          {incidents.map((incident, index) => (
            <Card key={index}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{incident.title}</CardTitle>
                    <CardDescription className="mt-1">
                      {incident.date} • Duration: {incident.duration}
                    </CardDescription>
                  </div>
                  {getStatusBadge(incident.status)}
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{incident.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      <div className="mt-12 text-center text-sm text-muted-foreground">
        <p>Subscribe to status updates via email or RSS feed</p>
        <p className="mt-2">
          For real-time updates, follow us on{" "}
          <a href="#" className="text-primary hover:underline">Twitter</a>
        </p>
      </div>
    </div>
  )
}
