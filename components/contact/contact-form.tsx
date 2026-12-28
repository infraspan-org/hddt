'use client';

import {
  Box,
  Button,
  Card,
  Checkbox,
  CheckboxGroup,
  Field,
  Fieldset,
  Flex,
  Input,
  NativeSelect,
  Skeleton,
  Stack,
  Textarea,
} from '@chakra-ui/react';
import HCaptcha from '@hcaptcha/react-hcaptcha';
import { useSearchParams } from 'next/navigation';
import { useTheme } from 'next-themes';
import { useMemo, useRef, useState, useTransition } from 'react';
import { LuSend } from 'react-icons/lu';
import { toaster } from '@/components/ui/toaster';
import { contactLimits, isContactCategory } from '@/lib/contact/categories';
import { hcaptchaSiteKey } from '@/lib/contact/config';
import { submitContact } from '@/lib/contact/actions';
import { countryCodes, countryName } from '@/sanity/lib/countryCodes';

export type ContactFormLabels = {
  category: string;
  categoryPlaceholder: string;
  equipment: string;
  equipmentRequired: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  countryPlaceholder: string;
  message: string;
  submit: string;
  required: string;
  invalidEmail: string;
  captchaRequired: string;
  successTitle: string;
  successDescription: string;
  errorTitle: string;
  errorDescription: string;
  captchaErrorDescription: string;
};

type Values = {
  category: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  equipment: string[];
  message: string;
};
type Errors = Partial<Record<keyof Values | 'captcha', string>>;

const emptyValues: Values = { category: '', name: '', email: '', phone: '', country: '', equipment: [], message: '' };

export function ContactFormSkeleton() {
  return (
    <Card.Root variant="subtle">
      <Card.Body gap="5" p={{ base: 5, md: 8 }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <Stack key={i} gap="2">
            <Skeleton h="4" w="24" />
            <Skeleton h="10" />
          </Stack>
        ))}
        <Stack gap="2">
          <Skeleton h="4" w="24" />
          <Skeleton h="32" />
        </Stack>
        <Skeleton h="20" w="304px" maxW="full" />
        <Skeleton h="11" w="40" rounded="full" />
      </Card.Body>
    </Card.Root>
  );
}

export function ContactForm({
  lang,
  categories,
  equipment,
  labels,
}: {
  lang: string;
  categories: { id: string; label: string }[];
  // Equipment for sale, offered when the category is Equipment sales
  equipment: { id: string; label: string }[];
  labels: ContactFormLabels;
}) {
  const searchParams = useSearchParams();
  const requested = searchParams.get('category');
  const requestedCategory = isContactCategory(requested) ? requested : '';
  const requestedEquipment = (searchParams.get('equipment') ?? '')
    .split(',')
    .filter((id) => equipment.some((item) => item.id === id));
  const requestKey = `${requestedCategory}|${requestedEquipment.join(',')}`;
  const [values, setValues] = useState<Values>({
    ...emptyValues,
    category: requestedCategory,
    equipment: requestedEquipment,
  });
  const [seenRequest, setSeenRequest] = useState(requestKey);
  const [errors, setErrors] = useState<Errors>({});
  const [token, setToken] = useState('');
  const [pending, startTransition] = useTransition();
  const captcha = useRef<HCaptcha>(null);
  const { resolvedTheme } = useTheme();

  // Links to this page (menu, footer, home, equipment table) change the category and equipment while the form is
  // already open
  if (requestKey !== seenRequest) {
    setSeenRequest(requestKey);
    if (requestedCategory) {
      setValues((current) => ({ ...current, category: requestedCategory, equipment: requestedEquipment }));
    }
  }

  const countries = useMemo(
    () =>
      countryCodes
        .map((code) => ({ code, name: countryName(code, lang) }))
        .sort((a, b) => a.name.localeCompare(b.name, lang)),
    [lang]
  );

  const set = (field: Exclude<keyof Values, 'equipment'>) => (event: { target: { value: string } }) => {
    setValues((current) => ({ ...current, [field]: event.target.value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const validate = (): Errors => {
    const next: Errors = {};
    if (!isContactCategory(values.category)) next.category = labels.required;
    if (!values.name.trim()) next.name = labels.required;
    if (!values.email.trim()) next.email = labels.required;
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) next.email = labels.invalidEmail;
    if (!values.country) next.country = labels.required;
    if (values.category === 'equipment_sales' && equipment.length > 0 && values.equipment.length === 0) {
      next.equipment = labels.equipmentRequired;
    }
    if (!values.message.trim()) next.message = labels.required;
    if (!token) next.captcha = labels.captchaRequired;
    return next;
  };

  const onSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    startTransition(async () => {
      let result;
      try {
        result = await submitContact({ ...values, captchaToken: token, lang });
      } catch {
        result = { ok: false, error: 'send' } as const;
      }
      if (result.ok) {
        toaster.create({ type: 'success', title: labels.successTitle, description: labels.successDescription });
        setValues(emptyValues);
      } else {
        toaster.create({
          type: 'error',
          title: labels.errorTitle,
          description: result.error === 'captcha' ? labels.captchaErrorDescription : labels.errorDescription,
        });
      }
      // Tokens are single use
      captcha.current?.resetCaptcha();
      setToken('');
    });
  };

  return (
    <Card.Root variant="subtle">
      <Card.Body p={{ base: 5, md: 8 }}>
        <form onSubmit={onSubmit} noValidate>
          <Stack gap="5">
            <Field.Root required invalid={!!errors.category}>
              <Field.Label fontWeight="bold">{labels.category}</Field.Label>
              <NativeSelect.Root>
                <NativeSelect.Field bg="bg" value={values.category} onChange={set('category')} name="category">
                  <option value="" disabled>
                    {labels.categoryPlaceholder}
                  </option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.label}
                    </option>
                  ))}
                </NativeSelect.Field>
                <NativeSelect.Indicator />
              </NativeSelect.Root>
              <Field.ErrorText>{errors.category}</Field.ErrorText>
            </Field.Root>

            {values.category === 'equipment_sales' && equipment.length > 0 && (
              <Fieldset.Root invalid={!!errors.equipment}>
                <Fieldset.Legend fontWeight="bold">{labels.equipment}</Fieldset.Legend>
                <CheckboxGroup
                  value={values.equipment}
                  onValueChange={(value) => {
                    setValues((current) => ({ ...current, equipment: value }));
                    setErrors((current) => ({ ...current, equipment: undefined }));
                  }}
                  w="full"
                >
                  <Stack gap="3" bg="bg" borderWidth="1px" rounded="md" p="4" maxH="56" overflowY="auto">
                    {equipment.map((item) => (
                      <Checkbox.Root key={item.id} value={item.id} colorPalette="secondary">
                        <Checkbox.HiddenInput />
                        <Checkbox.Control />
                        <Checkbox.Label>{item.label}</Checkbox.Label>
                      </Checkbox.Root>
                    ))}
                  </Stack>
                </CheckboxGroup>
                <Fieldset.ErrorText>{errors.equipment}</Fieldset.ErrorText>
              </Fieldset.Root>
            )}

            <Flex direction={{ base: 'column', md: 'row' }} gap="5">
              <Field.Root required invalid={!!errors.name}>
                <Field.Label fontWeight="bold">{labels.name}</Field.Label>
                <Input
                  bg="bg"
                  name="name"
                  autoComplete="name"
                  maxLength={contactLimits.name}
                  value={values.name}
                  onChange={set('name')}
                />
                <Field.ErrorText>{errors.name}</Field.ErrorText>
              </Field.Root>
              <Field.Root required invalid={!!errors.email}>
                <Field.Label fontWeight="bold">{labels.email}</Field.Label>
                <Input
                  bg="bg"
                  type="email"
                  name="email"
                  autoComplete="email"
                  maxLength={contactLimits.email}
                  value={values.email}
                  onChange={set('email')}
                />
                <Field.ErrorText>{errors.email}</Field.ErrorText>
              </Field.Root>
            </Flex>

            <Flex direction={{ base: 'column', md: 'row' }} gap="5">
              <Field.Root invalid={!!errors.phone}>
                <Field.Label fontWeight="bold">{labels.phone}</Field.Label>
                <Input
                  bg="bg"
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  maxLength={contactLimits.phone}
                  value={values.phone}
                  onChange={set('phone')}
                />
                <Field.ErrorText>{errors.phone}</Field.ErrorText>
              </Field.Root>
              <Field.Root required invalid={!!errors.country}>
                <Field.Label fontWeight="bold">{labels.country}</Field.Label>
                <NativeSelect.Root>
                  <NativeSelect.Field
                    bg="bg"
                    name="country"
                    autoComplete="country"
                    value={values.country}
                    onChange={set('country')}
                  >
                    <option value="" disabled>
                      {labels.countryPlaceholder}
                    </option>
                    {countries.map((country) => (
                      <option key={country.code} value={country.code}>
                        {country.name}
                      </option>
                    ))}
                  </NativeSelect.Field>
                  <NativeSelect.Indicator />
                </NativeSelect.Root>
                <Field.ErrorText>{errors.country}</Field.ErrorText>
              </Field.Root>
            </Flex>

            <Field.Root required invalid={!!errors.message}>
              <Field.Label fontWeight="bold">{labels.message}</Field.Label>
              <Textarea
                bg="bg"
                name="message"
                rows={6}
                maxLength={contactLimits.message}
                value={values.message}
                onChange={set('message')}
              />
              <Field.ErrorText>{errors.message}</Field.ErrorText>
            </Field.Root>

            <Field.Root invalid={!!errors.captcha}>
              <Box minH="78px">
                <HCaptcha
                  ref={captcha}
                  sitekey={hcaptchaSiteKey}
                  theme={resolvedTheme === 'dark' ? 'dark' : 'light'}
                  languageOverride={lang}
                  onVerify={(value) => {
                    setToken(value);
                    setErrors((current) => ({ ...current, captcha: undefined }));
                  }}
                  onExpire={() => setToken('')}
                  onError={() => setToken('')}
                />
              </Box>
              <Field.ErrorText>{errors.captcha}</Field.ErrorText>
            </Field.Root>

            <Box>
              <Button type="submit" colorPalette="accent" size="lg" rounded="full" loading={pending}>
                <LuSend />
                {labels.submit}
              </Button>
            </Box>
          </Stack>
        </form>
      </Card.Body>
    </Card.Root>
  );
}
