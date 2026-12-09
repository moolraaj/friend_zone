import GuestFooter from '@/Components/GuestFooter';
import GuestHeader from '@/Components/GuestHeader';
import InputError from '@/Components/InputError';
import MediaUploadBox from '@/Components/MediaUploadBox';
import PasswordInput from '@/Components/PasswordInput';
import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';

const inputClass =
    'mt-1 block w-full rounded-[3px] border border-[rgb(128_128_128_/_23%)] bg-white px-[18px] py-2 text-sm text-[#111827] placeholder-gray-400 focus:border-[rgb(128_128_128_/_23%)] focus:outline-none focus:ring-0';

export default function Register() {
    const [avatarPreview, setAvatarPreview] = useState(null);

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        phone: '',
        avatar: null,
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('register'), {
            forceFormData: true,
            onSuccess: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <div className="flex min-h-screen flex-col justify-between bg-[#fafafa]">
            <Head title="Create Account — Friend Zone" />

            <GuestHeader />

            <main className="flex flex-1 items-center justify-center py-10">
                <div className="w-full max-w-[1500px] px-[18px]">
                    <div className="mx-auto max-w-[600px] rounded-[6px] border border-[rgb(128_128_128_/_23%)] bg-white p-7 shadow-sm sm:p-9">
                        <div className="mb-5">
                            <h1 className="font-heading text-xl font-bold uppercase tracking-wide text-[#6366F1]">
                                Create Account
                            </h1>
                            <p className="mt-1 text-xs text-[#111827]">
                                Join Friend Zone to share posts and connect with friends.
                            </p>
                        </div>

                    <form onSubmit={submit} className="space-y-3.5">
                        <div>
                            <label
                                htmlFor="name"
                                className="block text-sm font-medium text-[#111827]"
                            >
                                Your name
                            </label>
                            <input
                                id="name"
                                type="text"
                                name="name"
                                value={data.name}
                                className={inputClass}
                                autoComplete="name"
                                autoFocus
                                onChange={(e) => setData('name', e.target.value)}
                                required
                            />
                            <InputError message={errors.name} className="mt-1" />
                        </div>

                        <div>
                            <label
                                htmlFor="email"
                                className="block text-sm font-medium text-[#111827]"
                            >
                                Your email
                            </label>
                            <input
                                id="email"
                                type="email"
                                name="email"
                                value={data.email}
                                className={inputClass}
                                autoComplete="username"
                                onChange={(e) => setData('email', e.target.value)}
                                required
                            />
                            <InputError message={errors.email} className="mt-1" />
                        </div>

                        <div>
                            <label
                                htmlFor="phone"
                                className="block text-sm font-medium text-[#111827]"
                            >
                                Your Phone number
                            </label>
                            <input
                                id="phone"
                                type="tel"
                                name="phone"
                                inputMode="numeric"
                                maxLength={10}
                                pattern="\d{10}"
                                value={data.phone}
                                className={inputClass}
                                autoComplete="tel"
                                onChange={(e) =>
                                    setData(
                                        'phone',
                                        e.target.value.replace(/\D/g, '').slice(0, 10)
                                    )
                                }
                                required
                            />
                            <InputError message={errors.phone} className="mt-1" />
                        </div>

                        <div>
                            <label
                                htmlFor="avatar"
                                className="block text-sm font-medium text-[#111827]"
                            >
                                Profile Photo
                            </label>
                            <MediaUploadBox
                                id="avatar"
                                accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
                                previewUrl={avatarPreview}
                                previewType="image"
                                label="Click or drag to upload profile photo"
                                sublabel="PNG, JPG, JPEG, WEBP"
                                onFileSelect={(file) => {
                                    setData('avatar', file);
                                    setAvatarPreview(URL.createObjectURL(file));
                                }}
                                onClear={() => {
                                    setData('avatar', null);
                                    setAvatarPreview(null);
                                }}
                            />
                            <InputError message={errors.avatar} className="mt-1" />
                        </div>

                        <div>
                            <label
                                htmlFor="password"
                                className="block text-sm font-medium text-[#111827]"
                            >
                                Password
                            </label>
                            <PasswordInput
                                id="password"
                                name="password"
                                value={data.password}
                                autoComplete="new-password"
                                onChange={(e) => setData('password', e.target.value)}
                                required
                            />
                            <InputError message={errors.password} className="mt-1" />
                        </div>

                        <div>
                            <label
                                htmlFor="password_confirmation"
                                className="block text-sm font-medium text-[#111827]"
                            >
                                Confirm Password
                            </label>
                            <PasswordInput
                                id="password_confirmation"
                                name="password_confirmation"
                                value={data.password_confirmation}
                                autoComplete="new-password"
                                onChange={(e) =>
                                    setData('password_confirmation', e.target.value)
                                }
                                required
                            />
                            <InputError
                                message={errors.password_confirmation}
                                className="mt-1"
                            />
                        </div>

                        <div className="space-y-3 pt-2">
                            <button
                                type="submit"
                                disabled={processing}
                                className="w-full rounded-[4px] bg-[#6366F1] px-7 py-2.5 text-base font-semibold uppercase tracking-wide text-[#fff] transition hover:bg-[#4F46E5] disabled:opacity-50"
                            >
                                {processing ? 'Creating...' : 'Create Account'}
                            </button>

                            <p className="text-center text-sm text-[#111827]">
                                Already have an account?{' '}
                                <Link
                                    href={route('login')}
                                    className="font-semibold text-[#111827] hover:underline"
                                >
                                    Sign in
                                </Link>
                            </p>
                        </div>
                    </form>
                    </div>
                </div>
            </main>

            <GuestFooter />
        </div>
    );
}
