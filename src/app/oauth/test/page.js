import { redirect } from 'next/navigation'

const t_url = 'https://sandbox.melhorenvio.com.br/oauth/authorize'
const t_client_id = '3719'
const t_rediret_uri = 'https://melhor-envio-oauth.vercel.app/authorized'
const t_scope = 'shipping-calculate shipping-cancel shipping-checkout shipping-companies shipping-generate shipping-preview shipping-print shipping-share shipping-tracking ecommerce-shipping'

export default function Home() {
  redirect(`${t_url}?client_id=${t_client_id}&redirect_uri=${t_rediret_uri}&response_type=code&scope=${t_scope}`)
}
