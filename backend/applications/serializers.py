
from rest_framework import serializers
from .models import Application


class ApplicationSerializer(serializers.ModelSerializer):

    franchise_name = serializers.CharField(
        source='franchise.name',
        read_only=True
    )

    class Meta:
        model = Application

        fields = [
            'id',
            'user',
            'franchise',
            'franchise_name',
            'full_name',
            'email',
            'phone',
            'address',
            'investment_budget',
            'message',
            'status',
            'admin_remarks',
            'applied_at',
        ]

        read_only_fields = [
            'id',
            'user',
            'status',
            'admin_remarks',
            'applied_at',
        ]


class AdminApplicationSerializer(serializers.ModelSerializer):

    franchise_name = serializers.CharField(
        source='franchise.name',
        read_only=True
    )

    username = serializers.CharField(
        source='user.username',
        read_only=True
    )

    class Meta:
        model = Application

        fields = [
            'id',
            'user',
            'username',
            'franchise',
            'franchise_name',
            'full_name',
            'email',
            'phone',
            'address',
            'investment_budget',
            'message',
            'status',
            'admin_remarks',
            'applied_at',
        ]

        # Status and admin_remarks must remain editable.
        read_only_fields = [
            'id',
            'user',
            'username',
            'franchise',
            'franchise_name',
            'full_name',
            'email',
            'phone',
            'address',
            'investment_budget',
            'message',
            'applied_at',
        ]
