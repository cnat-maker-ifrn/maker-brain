from django.contrib.auth.models import Group
from rest_framework import status
from rest_framework.test import APITestCase

from makerapp.models import School
from makerauth.models import User


class SchoolViewSetTests(APITestCase):

    def setUp(self):
        self.owner_group, _ = Group.objects.get_or_create(name="Owners")
        self.manager_group, _ = Group.objects.get_or_create(name="Managers")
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

        self.owner = User.objects.create_user(
            cpf="22255588846",
            email="owner@test.com",
            name="Owner User",
            cellphone="84999990002",
            bond="public_servant",
            password="password123",
        )
        self.owner.groups.add(self.owner_group)

        self.school = School.objects.create(
            name="Escola Existente",
            school_type="public",
            city="Natal",
            state="RN",
        )

    def test_unauthenticated_user_cannot_list_or_create_schools(self):
        res = self.client.get('/api/makerapp/schools/')
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

        res = self.client.post('/api/makerapp/schools/', {
            'name': 'Nova Escola',
            'school_type': 'public',
        })
        self.assertEqual(res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_authenticated_requester_can_list_schools(self):
        self.client.force_authenticate(user=self.requester)
        res = self.client.get('/api/makerapp/schools/')
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(res.data), 1)
        self.assertEqual(res.data[0]['name'], 'Escola Existente')

    def test_authenticated_requester_can_create_public_school(self):
        self.client.force_authenticate(user=self.requester)
        payload = {
            'name': 'Escola Estadual Nova',
            'school_type': 'public',
            'city': 'Parnamirim',
            'state': 'RN',
        }
        res = self.client.post('/api/makerapp/schools/', payload)
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.data['name'], 'Escola Estadual Nova')
        self.assertEqual(res.data['school_type'], 'public')
        self.assertTrue(School.objects.filter(name='Escola Estadual Nova').exists())

    def test_authenticated_requester_can_create_private_school(self):
        self.client.force_authenticate(user=self.requester)
        payload = {
            'name': 'Colégio Privado Novo',
            'school_type': 'private',
        }
        res = self.client.post('/api/makerapp/schools/', payload)
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.data['name'], 'Colégio Privado Novo')
        self.assertEqual(res.data['school_type'], 'private')
        self.assertTrue(School.objects.filter(name='Colégio Privado Novo').exists())

    def test_school_creation_validation(self):
        self.client.force_authenticate(user=self.requester)
        # Missing school_type
        res = self.client.post('/api/makerapp/schools/', {'name': 'Escola Sem Tipo'})
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('school_type', res.data)

        # Invalid school_type
        res = self.client.post('/api/makerapp/schools/', {'name': 'Escola Invalida', 'school_type': 'other'})
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_requester_cannot_delete_or_update_school(self):
        self.client.force_authenticate(user=self.requester)
        res = self.client.delete(f'/api/makerapp/schools/{self.school.id}/')
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

        res = self.client.patch(f'/api/makerapp/schools/{self.school.id}/', {'name': 'Novo Nome'})
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)
