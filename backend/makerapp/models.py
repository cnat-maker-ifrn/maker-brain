from django.db import models
from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.validators import FileExtensionValidator


class School(models.Model):
    SCHOOL_TYPE_CHOICES = [
        ('public', 'Public'),
        ('private', 'Private'),
    ]

    name = models.CharField(max_length=255)
    school_type = models.CharField(max_length=7, choices=SCHOOL_TYPE_CHOICES)
    city = models.CharField(max_length=100, blank=True) 
    state = models.CharField(max_length=2,  blank=True)

    class Meta:
        db_table = "schools"

    def __str__(self):
        return f"{self.name} ({self.city}/{self.state})"

class Company(models.Model):
    name = models.CharField(max_length=255)
    cnpj = models.CharField(max_length=14, unique=True, null=True, blank=True)
    is_incubated = models.BooleanField(default=False)

    class Meta:
        db_table = "companies"

    def __str__(self):
        return f"{self.name} ({self.cnpj})"

class Visit(models.Model):
    VISIT_TYPE_CHOICES = [
        ('fast', 'Fast'),
        ('childish', 'Childish'),
        ('technical', 'Technical'),
    ]

    ACCEPTANCE_STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('accepted', 'Accepted'),
        ('rejected', 'Rejected')
    ]

    REQUESTER_ORIGIN_CHOICES = [
        ('cnat', 'CNAT'),
        ('school', 'School'),
        ('company', 'Company'),
        ('external', 'External')
    ]
    
    DEPARTMENT_CHOICES = [
        ('diatinf', 'DIATINF'),
        ('diaren', 'DIAREN'),
        ('diacon', 'DIACON'),
        ('diacin', 'DIACIN'),
        ('diac', 'DIAC')
    ]

    visit_type = models.CharField(max_length=9, choices=VISIT_TYPE_CHOICES)
    scheduling_date = models.DateTimeField()
    has_visited = models.BooleanField(default=False)
    forecast_number_of_visitors = models.IntegerField()
    real_number_of_visitors = models.IntegerField(null=True, blank=True)
    is_visit_closed = models.BooleanField(default=False)
    photo = models.ImageField(upload_to='visit_photos/', null=True, blank=True)
    observations = models.TextField(null=True, blank=True)
    description = models.TextField(null=True, blank=True)
    acceptance_status = models.CharField(max_length=8, choices=ACCEPTANCE_STATUS_CHOICES, default='pending')
    requester = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name='visits', null=True, blank=True)
    requester_origin = models.CharField(max_length=8, choices=REQUESTER_ORIGIN_CHOICES)
    cnat_department = models.CharField(max_length=7, choices=DEPARTMENT_CHOICES, null=True, blank=True)
    school = models.ForeignKey('School', on_delete=models.PROTECT, related_name='visits', null=True, blank=True)
    company = models.ForeignKey('Company', on_delete=models.PROTECT, related_name='visits', null=True, blank=True)

    class Meta:
        db_table = "visits"

    def __str__(self):
        return f"Visit {self.visit_type}"

class Service(models.Model):
    SERVICE_TYPE_CHOICES = [
        ('3d_printing', '3D Printing'),
        ('laser_cutting', 'Laser Cutting'),
        ('stamping', 'Stamping'),
    ]

    ACCEPTANCE_STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('accepted', 'Accepted'),
        ('rejected', 'Rejected'),
    ]

    ALLOWED_FILE_EXTENSIONS = ['stl', 'obj', 'jpg', 'jpeg', 'png']
    REQUESTER_ORIGIN_CHOICES = Visit.REQUESTER_ORIGIN_CHOICES
    DEPARTMENT_CHOICES = Visit.DEPARTMENT_CHOICES

    name = models.CharField(max_length=13, choices=SERVICE_TYPE_CHOICES)
    file = models.FileField(
        upload_to='service_files/',
        validators=[FileExtensionValidator(allowed_extensions=ALLOWED_FILE_EXTENSIONS)],
    )
    description = models.TextField()
    quantity = models.IntegerField()
    acceptance_status = models.CharField(max_length=8, choices=ACCEPTANCE_STATUS_CHOICES, default='pending')
    is_completed = models.BooleanField(default=False)
    requester = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name='services',
    )
    requester_origin = models.CharField(max_length=8, choices=REQUESTER_ORIGIN_CHOICES, default='external')
    cnat_department = models.CharField(max_length=7, choices=DEPARTMENT_CHOICES, null=True, blank=True)
    school = models.ForeignKey('School', on_delete=models.PROTECT, related_name='services', null=True, blank=True)
    company = models.ForeignKey('Company', on_delete=models.PROTECT, related_name='services', null=True, blank=True)

    class Meta:
        db_table = "services"

    def __str__(self):
        return f"Service {self.name} ({self.quantity}x)"


class ScheduleBlock(models.Model):
    start_datetime = models.DateTimeField()
    end_datetime = models.DateTimeField()
    all_day = models.BooleanField(default=True)
    reason = models.CharField(max_length=255, blank=True, default='')
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='schedule_blocks',
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "schedule_blocks"
        ordering = ['start_datetime']

    def clean(self):
        super().clean()
        if self.end_datetime and self.start_datetime and self.end_datetime <= self.start_datetime:
            raise ValidationError({'end_datetime': 'End datetime must be after start datetime.'})

    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)

    def __str__(self):
        return f"ScheduleBlock from {self.start_datetime} to {self.end_datetime} ({self.reason})"
