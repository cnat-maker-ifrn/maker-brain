from django.contrib.auth.models import Group
from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework import status
from rest_framework.test import APITestCase

from makerapp.models import Company, School, Service
from makerauth.models import User


class CompanyViewSetTests(APITestCase):

    def setUp(self):
        self.owner_group, _ = Group.objects.get_or_create(name="Owners")
        self.requester_group, _ = Group.objects.get_or_create(name="Requesters")

        self.requester = User.objects.create_user(
            cpf="11144477735",
            email="requester@test.com",
            name="Requester User",
            cellphone="84999990001",
            bond="external",
            password="password123",
        )
        self.requester.groups.add(self.requester_group)

        self.company = Company.objects.create(
            name="Empresa Existente",
            cnpj="12345678000195",
            is_incubated=False,
        )

    def test_unauthenticated_user_cannot_list_or_create_companies(self):
        res = self.client.get('/api/makerapp/companies/')
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

        res = self.client.post('/api/makerapp/companies/', {
            'name': 'Nova Empresa',
            'is_incubated': True,
        })
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_authenticated_requester_can_list_companies(self):
        self.client.force_authenticate(user=self.requester)
        res = self.client.get('/api/makerapp/companies/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res.data), 1)
        self.assertEqual(res.data[0]['name'], 'Empresa Existente')

    def test_authenticated_requester_can_create_incubated_company(self):
        self.client.force_authenticate(user=self.requester)
        res = self.client.post('/api/makerapp/companies/', {
            'name': 'Startup Incubada',
            'cnpj': '11.222.333/0001-81',
            'is_incubated': True,
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.data['name'], 'Startup Incubada')
        self.assertEqual(res.data['cnpj'], '11222333000181')
        self.assertTrue(res.data['is_incubated'])

    def test_authenticated_requester_can_create_multiple_companies_without_cnpj(self):
        self.client.force_authenticate(user=self.requester)
        res1 = self.client.post('/api/makerapp/companies/', {
            'name': 'Empresa Sem CNPJ 1',
            'cnpj': '',
            'is_incubated': False,
        }, format='json')
        res2 = self.client.post('/api/makerapp/companies/', {
            'name': 'Empresa Sem CNPJ 2',
            'cnpj': '',
            'is_incubated': True,
        }, format='json')
        self.assertEqual(res1.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res2.status_code, status.HTTP_201_CREATED)
        self.assertIsNone(res1.data['cnpj'])
        self.assertIsNone(res2.data['cnpj'])
        self.assertFalse(res1.data['is_incubated'])
        self.assertTrue(res2.data['is_incubated'])

    def test_company_creation_rejects_invalid_cnpj_length(self):
        self.client.force_authenticate(user=self.requester)
        res = self.client.post('/api/makerapp/companies/', {
            'name': 'Empresa CNPJ Invalido',
            'cnpj': '12345',
            'is_incubated': False,
        }, format='json')
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('cnpj', res.data)

    def test_requester_cannot_update_or_delete_company(self):
        self.client.force_authenticate(user=self.requester)
        res = self.client.patch(f'/api/makerapp/companies/{self.company.id}/', {'name': 'Outro Nome'})
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

        res = self.client.delete(f'/api/makerapp/companies/{self.company.id}/')
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)


class ServiceSchoolCompanyRelationTests(APITestCase):

    def setUp(self):
        self.requester_group, _ = Group.objects.get_or_create(name="Requesters")
        self.requester = User.objects.create_user(
            cpf="33366699957",
            email="requester@maker.com",
            name="Requester",
            cellphone="84999990004",
            bond="external",
            password="password123",
        )
        self.requester.groups.add(self.requester_group)

        self.school = School.objects.create(
            name="Escola Teste",
            school_type="public",
            city="Natal",
            state="RN",
        )
        self.company = Company.objects.create(
            name="Empresa Incubada Teste",
            cnpj="98765432000199",
            is_incubated=True,
        )

    def _upload_file(self):
        return SimpleUploadedFile("peca.stl", b"solid peca endsolid", content_type="application/octet-stream")

    def test_create_service_requires_requester_origin(self):
        self.client.force_authenticate(user=self.requester)
        res = self.client.post('/api/makerapp/services/', {
            'name': 'stamping',
            'quantity': 1,
            'description': 'Sem vínculo',
            'file': self._upload_file(),
        })
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('requester_origin', res.data)

    def test_create_service_linked_to_school(self):
        self.client.force_authenticate(user=self.requester)
        res = self.client.post('/api/makerapp/services/', {
            'name': '3d_printing',
            'quantity': 2,
            'description': 'Suporte didático',
            'file': self._upload_file(),
            'requester_origin': 'school',
            'school': self.school.id,
        })
        self.assertEqual(res.status_code, status.HTTP_201_CREATED, res.data)
        self.assertEqual(res.data['requester_origin'], 'school')
        self.assertEqual(res.data['school'], self.school.id)
        self.assertEqual(res.data['school_name'], 'Escola Teste')
        self.assertIsNone(res.data['company'])
        self.assertIsNone(res.data['company_is_incubated'])
        self.assertEqual(Service.objects.get(pk=res.data['id']).school, self.school)

    def test_create_service_requires_school_when_origin_is_school(self):
        self.client.force_authenticate(user=self.requester)
        res = self.client.post('/api/makerapp/services/', {
            'name': '3d_printing',
            'quantity': 2,
            'description': 'Sem escola',
            'file': self._upload_file(),
            'requester_origin': 'school',
        })
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('school', res.data)

    def test_create_service_linked_to_company(self):
        self.client.force_authenticate(user=self.requester)
        res = self.client.post('/api/makerapp/services/', {
            'name': 'laser_cutting',
            'quantity': 5,
            'description': 'Protótipo de caixa',
            'file': self._upload_file(),
            'requester_origin': 'company',
            'company': self.company.id,
        })
        self.assertEqual(res.status_code, status.HTTP_201_CREATED, res.data)
        self.assertEqual(res.data['requester_origin'], 'company')
        self.assertEqual(res.data['company'], self.company.id)
        self.assertEqual(res.data['company_name'], 'Empresa Incubada Teste')
        self.assertTrue(res.data['company_is_incubated'])
        self.assertIsNone(res.data['school'])
        self.assertEqual(Service.objects.get(pk=res.data['id']).company, self.company)

    def test_create_service_requires_company_when_origin_is_company(self):
        self.client.force_authenticate(user=self.requester)
        res = self.client.post('/api/makerapp/services/', {
            'name': 'laser_cutting',
            'quantity': 5,
            'description': 'Sem empresa',
            'file': self._upload_file(),
            'requester_origin': 'company',
        })
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('company', res.data)

    def test_create_service_linked_to_cnat_department(self):
        self.client.force_authenticate(user=self.requester)
        res = self.client.post('/api/makerapp/services/', {
            'name': '3d_printing',
            'quantity': 3,
            'description': 'Projeto interno',
            'file': self._upload_file(),
            'requester_origin': 'cnat',
            'cnat_department': 'diatinf',
        })
        self.assertEqual(res.status_code, status.HTTP_201_CREATED, res.data)
        self.assertEqual(res.data['requester_origin'], 'cnat')
        self.assertEqual(res.data['cnat_department'], 'diatinf')

    def test_create_service_requires_department_when_origin_is_cnat(self):
        self.client.force_authenticate(user=self.requester)
        res = self.client.post('/api/makerapp/services/', {
            'name': '3d_printing',
            'quantity': 3,
            'description': 'Sem departamento',
            'file': self._upload_file(),
            'requester_origin': 'cnat',
        })
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('cnat_department', res.data)

    def test_create_service_with_external_origin(self):
        self.client.force_authenticate(user=self.requester)
        res = self.client.post('/api/makerapp/services/', {
            'name': 'stamping',
            'quantity': 1,
            'description': 'Camiseta evento',
            'file': self._upload_file(),
            'requester_origin': 'external',
        })
        self.assertEqual(res.status_code, status.HTTP_201_CREATED, res.data)
        self.assertEqual(res.data['requester_origin'], 'external')
        self.assertIsNone(res.data['school'])
        self.assertIsNone(res.data['company'])
        self.assertIsNone(res.data['cnat_department'])

    def test_cannot_link_service_to_both_school_and_company(self):
        self.client.force_authenticate(user=self.requester)
        res = self.client.post('/api/makerapp/services/', {
            'name': '3d_printing',
            'quantity': 1,
            'description': 'Conflito',
            'file': self._upload_file(),
            'requester_origin': 'school',
            'school': self.school.id,
            'company': self.company.id,
        })
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_school_and_company_protect_on_delete_with_service(self):
        service_school = Service.objects.create(
            name='3d_printing',
            file=self._upload_file(),
            description='Com escola',
            quantity=1,
            requester=self.requester,
            requester_origin='school',
            school=self.school,
        )
        service_company = Service.objects.create(
            name='laser_cutting',
            file=self._upload_file(),
            description='Com empresa',
            quantity=1,
            requester=self.requester,
            requester_origin='company',
            company=self.company,
        )
        self.assertEqual(self.school.services.count(), 1)
        self.assertEqual(self.company.services.count(), 1)
        self.assertEqual(service_school.school, self.school)
        self.assertEqual(service_company.company, self.company)
        with self.assertRaises(Exception):
            self.school.delete()
        with self.assertRaises(Exception):
            self.company.delete()
