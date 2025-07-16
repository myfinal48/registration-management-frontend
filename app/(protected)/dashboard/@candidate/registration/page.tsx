import { RegistrationWizard } from "@/components/modules/dashboard/candidate/home/registration/RegistrationWizard";

export default function RegistrationPage() {
  return (
    <div className="container mx-auto py-8 px-4">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Formulaire d&apos;inscription</h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Complétez votre dossier d&apos;inscription en 3 étapes simples. Vos données sont sauvegardées automatiquement à
          chaque étape.
        </p>
      </div>

      <RegistrationWizard />
    </div>
  )
}
