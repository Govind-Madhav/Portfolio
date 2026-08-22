terraform {
  required_version = ">= 1.5.0"
  required_providers {
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 3.100"
    }
  }
}

provider "azurerm" {
  features {}
}

# ── Resource Group ──────────────────────────────────────────────

resource "azurerm_resource_group" "rg" {
  name     = var.resource_group_name
  location = var.azure_location

  tags = {
    Environment = var.environment
    Project     = var.app_name
    ManagedBy   = "Terraform"
  }
}

# ── Azure Container Registry (ACR) ───────────────────────────────

resource "azurerm_container_registry" "acr" {
  name                = var.acr_name
  resource_group_name = azurerm_resource_group.rg.name
  location            = azurerm_resource_group.rg.location
  sku                 = "Basic"
  admin_enabled       = true

  tags = {
    Environment = var.environment
    Project     = var.app_name
  }
}

# ── Log Analytics Workspace ─────────────────────────────────────

resource "azurerm_log_analytics_workspace" "logs" {
  name                = "${var.app_name}-logs"
  location            = azurerm_resource_group.rg.location
  resource_group_name = azurerm_resource_group.rg.name
  sku                 = "PerGB2018"
  retention_in_days   = 30
}

# ── Container Apps Environment ──────────────────────────────────

resource "azurerm_container_app_environment" "env" {
  name                       = "${var.app_name}-env"
  location                   = azurerm_resource_group.rg.location
  resource_group_name        = azurerm_resource_group.rg.name
  log_analytics_workspace_id = azurerm_log_analytics_workspace.logs.id
}

# ── Azure Container App ─────────────────────────────────────────

resource "azurerm_container_app" "app" {
  name                         = var.app_name
  container_app_environment_id = azurerm_container_app_environment.env.id
  resource_group_name          = azurerm_resource_group.rg.name
  revision_mode                = "Single"

  registry {
    server               = azurerm_container_registry.acr.login_server
    username             = azurerm_container_registry.acr.admin_username
    password_secret_name = REDACTED
  }

  secret {
    name  = REDACTED
    value = azurerm_container_registry.acr.admin_password
  }

  secret {
    name  = "database-url"
    value = var.database_url
  }

  secret {
    name  = "auth-secret"
    value = var.auth_secret
  }

  secret {
    name  = "resend-api-key"
    value = var.resend_api_key != "" ? var.resend_api_key : "none"
  }

  secret {
    name  = "uploadthing-token"
    value = var.uploadthing_token != "" ? var.uploadthing_token : "none"
  }

  secret {
    name  = "github-token"
    value = var.github_token != "" ? var.github_token : "none"
  }

  secret {
    name  = "fingerprint-salt"
    value = var.fingerprint_salt
  }

  template {
    container {
      name   = "portfolio"
      image  = var.container_image
      cpu    = var.cpu_reservation
      memory = var.memory_reservation

      env {
        name        = "DATABASE_URL"
        secret_name = "database-url"
      }

      env {
        name        = "AUTH_SECRET"
        secret_name = "auth-secret"
      }

      env {
        name  = "AUTH_URL"
        value = var.auth_url != "" ? var.auth_url : "https://${var.app_name}.${azurerm_container_app_environment.env.default_domain}"
      }

      env {
        name  = "NEXT_PUBLIC_SITE_URL"
        value = var.next_public_site_url != "" ? var.next_public_site_url : "https://${var.app_name}.${azurerm_container_app_environment.env.default_domain}"
      }

      env {
        name        = "FINGERPRINT_SALT"
        secret_name = "fingerprint-salt"
      }

      env {
        name        = "RESEND_API_KEY"
        secret_name = "resend-api-key"
      }

      env {
        name        = "UPLOADTHING_TOKEN"
        secret_name = "uploadthing-token"
      }

      env {
        name        = "GITHUB_TOKEN"
        secret_name = "github-token"
      }

      env {
        name  = "CONTACT_EMAIL_TO"
        value = var.contact_email_to
      }

      env {
        name  = "CONTACT_EMAIL_FROM"
        value = var.contact_email_from
      }

      env {
        name  = "BLOG_EMAIL_FROM"
        value = var.blog_email_from
      }

      env {
        name  = "PORT"
        value = "3000"
      }
    }
  }

  ingress {
    allow_insecure_connections = false
    external_enabled           = true
    target_port                = 3000
    traffic_weight {
      percentage      = 100
      latest_revision = true
    }
  }

  tags = {
    Environment = var.environment
    Project     = var.app_name
  }
}
