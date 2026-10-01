export interface Modules {
    food_delivery_allowed: boolean
    grocery_delivery_allowed: boolean
    pharmacy_delivery_allowed: boolean
    app_name: string
    app_logo: string
    take_away_allowed: boolean
    table_booking_allowed: boolean
    payment_gateway: string
    razorpay_key_id?: string | null
    razorpay_key_secret?: string | null
    razorpay_webhook_secret?: string | null
    stripe_key_id?: string | null
    stripe_key_secret?: string | null
    stripe_webhook_secret?: string | null
    paypal_key_id?: string | null
    paypal_key_secret?: string | null
    paypal_webhook_id?: string | null
    theme: string
    support_email: string
    support_phone: string
    whatsapp_number: string
    currency: string
    timezone: string
    enabled_languages: string[]
    default_language: string
    youtube_link?: string | null
    instagram_link?: string | null
    facebook_link?: string | null
    twitter_link?: string | null
    maintenance_mode: boolean
    min_order_value: number
    max_delivery_distance_km: number
    redis_location: 'docker' | 'external'
    redis_host: string
    redis_port: number
    redis_password?: string | null
    redis_username?: string | null
    redis_ssl: boolean
    celery_location: 'docker' | 'external'
    celery_broker_url?: string | null
    file_storage_location: 'docker' | 'external'
    file_storage_cloud_provider?: 'aws_s3' | 'google_cloud' | 'azure_blob' | 'cloudflare_r2' | 'digital_ocean' | 'cloudinary' | null
    cloud_provider_api_key?: string | null
    cloud_provider_secret_key?: string | null
    cloud_provider_bucket_name?: string | null
    cloud_provider_region?: string | null
    cloud_provider_endpoint_url?: string | null
    gcp_service_account_json?: string | null
    gcp_project_id?: string | null
    azure_account_name?: string | null
    azure_account_key?: string | null
    azure_connection_string?: string | null
    azure_container_name?: string | null
    cloudinary_cloud_name?: string | null
    llm_location: 'docker' | 'external'
    llm_provider?: 'groq' | 'openrouter' | 'gemini' | 'openai' | null
    llm_api_key?: string | null
    llm_base_url?: string | null
    llm_text_model: string
    llm_image_model: string
    email_provider: 'smtp' | 'sendgrid' | 'ses'
    email_from_address?: string | null
    email_from_name?: string | null
    smtp_host?: string | null
    smtp_port: number
    smtp_username?: string | null
    smtp_password?: string | null
    smtp_use_tls: boolean
    sendgrid_api_key?: string | null
    ses_access_key?: string | null
    ses_secret_key?: string | null
    ses_region?: string | null
    otp_provider: 'twilio' | 'msg91'
    default_country_code: string
    otp_expiration_seconds: number
    twilio_account_sid?: string | null
    twilio_auth_token?: string | null
    twilio_phone_number?: string | null
    msg91_auth_key?: string | null
    msg91_template_id?: string | null
    msg91_sender_id?: string | null
    firebase_enabled: boolean
    firebase_service_account_json?: string | null
    firebase_database_url?: string | null
    firebase_project_id?: string | null
    google_maps_api_key?: string | null
}