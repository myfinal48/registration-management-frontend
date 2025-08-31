import { Suspense } from 'react';
import {LoginForm} from "@/components/modules/auth";

export default function LoginPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <LoginForm/>
        </Suspense>
    )
}