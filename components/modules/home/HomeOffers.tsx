import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowRight, Star, Building, MapPin, Clock, Users, Briefcase } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"

export function HomeOffers() {
    const features = [
        {
            title: "Formulaire multi-étapes",
            description: "Remplissez facilement vos informations personnelles, académiques et choisissez vos filières.",
            icon: Clock,
        },
        {
            title: "Téléversement sécurisé",
            description: "Ajoutez vos documents justificatifs (CNI, diplômes, acte de naissance, etc.) en toute sécurité.",
            icon: Star,
        },
        {
            title: "Paiement en ligne intégré",
            description: "Effectuez votre paiement directement sur la plateforme et suivez sa validation.",
            icon: Briefcase,
        },
        {
            title: "Suivi de dossier en temps réel",
            description: "Consultez l'état d'avancement de votre dossier et recevez des notifications à chaque étape.",
            icon: Users,
        },
        {
            title: "Notifications automatiques",
            description: "Recevez des emails et rappels pour ne manquer aucune étape importante.",
            icon: Building,
        },
        {
            title: "Sécurité et accès par rôle",
            description: "Accès sécurisé pour candidats, agents de validation, analystes financiers et administrateurs.",
            icon: MapPin,
        },
    ]

    return (
        <section className="py-16 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-12 animate-fade-in">
                    <h2 className="text-3xl font-bold text-foreground mb-4">Fonctionnalités principales</h2>
                    <p className="text-muted-foreground">Découvrez les atouts de Mongo pour la gestion des inscriptions</p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {features.map((feature, index) => (
                        <Card key={feature.title} className="card-hover animate-slide-in" style={{ animationDelay: `${index * 0.1}s` }}>
                            <CardHeader>
                                <div className="flex items-center mb-2">
                                    <feature.icon className="h-6 w-6 text-primary mr-2" />
                                    <CardTitle className="text-xl">{feature.title}</CardTitle>
                                </div>
                                <CardDescription>{feature.description}</CardDescription>
                            </CardHeader>
                        </Card>
                    ))}
                </div>
                <div className="text-center mt-8">
                    <Link href="/dashboard">
                        <Button className="btn-animate">
                            Découvrir Mongo
                            <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                    </Link>
                </div>
            </div>
        </section>
    )
}