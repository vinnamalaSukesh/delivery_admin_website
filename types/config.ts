export interface Modules {
    food_delivery_allowed: boolean
    grocery_delivery_allowed: boolean
    pharmacy_delivery_allowed: boolean
    app_name: string
    app_logo: string
    take_away_allowed: boolean
    table_booking_allowed: boolean
    payment_gateway: string
    theme: string
    support_email: string
    support_phone: string
    whatsapp_number: string
    currency: string
    timezone: string
    youtube_link?: string | null
    instagram_link?: string | null
    facebook_link?: string | null
    twitter_link?: string | null
    maintenance_mode: boolean
    min_order_value: number
    max_delivery_distance_km: number
    redis_location: 'localhost' | 'docker' | 'external'
    redis_host: string
    redis_port: number
    redis_password?: string | null
    celery_location: 'localhost' | 'docker' | 'external'
    celery_broker_url?: string | null
}